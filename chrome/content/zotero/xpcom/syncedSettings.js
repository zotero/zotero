/*
    ***** BEGIN LICENSE BLOCK *****
    
    Copyright © 2013 Center for History and New Media
                     George Mason University, Fairfax, Virginia, USA
                     http://zotero.org
    
    This file is part of Zotero.
    
    Zotero is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License as published by
    the Free Software Foundation, either version 3 of the License, or
    (at your option) any later version.
    
    Zotero is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Affero General Public License for more details.
    
    You should have received a copy of the GNU Affero General Public License
    along with Zotero.  If not, see <http://www.gnu.org/licenses/>.
    
    ***** END LICENSE BLOCK *****
*/

/**
 * @namespace
 */
Zotero.SyncedSettings = (function () {
	var _cache = {};
	
	// Must match Zotero_Settings::$allowedSettings in the dataserver
	let _allowedSettings = [
		'attachmentRenameTemplate',
		'autoRenameFiles',
		'autoRenameFilesFileTypes',
		'feeds',
		'tagColors',
		/^lastPageIndex_(u|g[0-9]+)_[A-Z0-9]{8}$/,
		/^lastRead_(g[0-9]+)_[A-Z0-9]{8}$/,
		/^lastReadAloudPosition_(u|g[0-9]+)_[A-Z0-9]{8}$/,
		'readerCustomThemes'
	];
	
	//
	// Public methods
	//
	var module = {
		idColumn: "setting",
		table: "syncedSettings",

		/**
		 * @param {String} setting
		 * @return {Boolean} - True if the server accepts writes to the setting
		 */
		isAllowedSetting: function (setting) {
			return _allowedSettings.some(x => (typeof x == 'string' ? x === setting : x.test(setting)));
		},

		/**
		 * An event which allows to tap into the sync transaction and update
		 * parts of the client which rely on synced settings.
		 */
		onSyncDownload: {
			listeners: {},
			addListener: function (libraryID, setting, fn, bindTarget=null) {
				if (!this.listeners[libraryID]) {
					this.listeners[libraryID] = {};
				}
				if (!this.listeners[libraryID][setting]) {
					this.listeners[libraryID][setting] = [];
				}
				this.listeners[libraryID][setting].push([fn, bindTarget]);
			},
			/**
			 * @param {Integer} libraryID
			 * @param {String} setting - name of the setting
			 * @param {Object} oldValue
			 * @param {Object} newValue
			 * @param {Boolean} conflict - true if both client and remote values had changed before sync
			 */
			trigger: async function (libraryID, setting, oldValue, newValue, conflict) {
				var libListeners = this.listeners[libraryID] || {};
				var settingListeners = libListeners[setting] || [];
				Array.prototype.splice.call(arguments, 0, 2);
				if (settingListeners) {
					for (let listener of settingListeners) {
						await Promise.resolve(listener[0].apply(listener[1], arguments));
					}
				}
			}
		},
		
		loadAll: async function (libraryID) {
			Zotero.debug("Loading synced settings for library " + libraryID);
			
			_cache[libraryID] = {};
			
			var invalid = [];
			
			var sql = "SELECT setting, value, synced, version, clientVersion FROM syncedSettings "
				+ "WHERE libraryID=?";
			await Zotero.DB.queryAsync(
				sql,
				libraryID,
				{
					onRow: function (row) {
						var setting = row.getResultByIndex(0);
						
						var value = row.getResultByIndex(1);
						try {
							value = JSON.parse(value);
						}
						catch (e) {
							invalid.push([libraryID, setting]);
							return;
						}
						
						_cache[libraryID][setting] = {
							value,
							synced: !!row.getResultByIndex(2),
							version: row.getResultByIndex(3),
							clientVersion: row.getResultByIndex(4)
						};
					}
				}
			);
			
			//
			// Delete invalid settings
			//
			if (_cache[libraryID].tagColors) {
				// Sanitize colored tags -- shouldn't be necessary, but just in case a bad value makes it
				// into the setting
				let fixed = false;
				let tagColors = _cache[libraryID].tagColors.value;
				// Not an array
				if (!Array.isArray(tagColors)) {
					tagColors = [];
					fixed = true;
				}
				// Invalid tag
				tagColors = tagColors.filter((color) => {
					if (typeof color != 'object' || typeof color.name != 'string' || typeof color.color != 'string') {
						Zotero.logError("Removing invalid colored tag: " + JSON.stringify(color));
						fixed = true;
						return false;
					}
					return true;
				});
				// Before whitespace was trimmed in Tags.setColor() in 5.0.75
				tagColors.forEach((tag) => {
					let trimmed = tag.name.trim();
					if (trimmed != tag.name) {
						tag.name = trimmed;
						fixed = true;
					}
				});
				if (fixed) {
					await this.set(libraryID, 'tagColors', tagColors);
				}
			}
		},
		
		/**
		 * Return settings object
		 *
		 * @return {Object|null}
		 */
		get: function (libraryID, setting) {
			if (!_cache[libraryID]) {
				throw new Zotero.Exception.UnloadedDataException(
					"Synced settings not loaded for library " + libraryID,
					"syncedSettings"
				);
			}
			
			if (!_cache[libraryID][setting]) {
				return null;
			}
			
			return JSON.parse(JSON.stringify(_cache[libraryID][setting].value));
		},
		
		/**
		 * Return all settings in a library
		 *
		 * @return {Object} - Object mapping setting names to objects with 'value', 'synced',
		 *     'version', and 'clientVersion' properties
		 */
		getAll: function (libraryID) {
			if (!_cache[libraryID]) {
				throw new Zotero.Exception.UnloadedDataException(
					"Synced settings not loaded for library " + libraryID,
					"syncedSettings"
				);
			}
			
			return JSON.parse(JSON.stringify(_cache[libraryID]));
		},
		
		/**
		 * Used by sync, the local API, and tests
		 *
		 * @return {Object} - Object with 'synced', 'version', and 'clientVersion' properties
		 */
		getMetadata: function (libraryID, setting) {
			if (!_cache[libraryID]) {
				throw new Zotero.Exception.UnloadedDataException(
					"Synced settings not loaded for library " + libraryID,
					"syncedSettings"
				);
			}
			
			var o = _cache[libraryID][setting];
			if (!o) {
				return null;
			}
			return {
				synced: o.synced,
				version: o.version,
				clientVersion: o.clientVersion
			};
		},
		
		getUnsynced: async function (libraryID) {
			var sql = "SELECT setting, value FROM syncedSettings WHERE synced=0 AND libraryID=?";
			var rows = await Zotero.DB.queryAsync(sql, libraryID);
			var obj = {};
			for (let row of rows) {
				if (!this.isAllowedSetting(row.setting)) {
					Zotero.debug(`Skipping upload of invalid setting '${row.setting}'`, 2);
					continue;
				}
				obj[row.setting] = JSON.parse(row.value);
			}
			return obj;
		},
		
		markAsSynced: async function (libraryID, settings, version) {
			var sql = "UPDATE syncedSettings SET synced=1, version=? WHERE libraryID=? AND setting IN "
				+ "(" + settings.map(x => '?').join(', ') + ")";
			await Zotero.DB.queryAsync(sql, [version, libraryID].concat(settings));
			for (let key of settings) {
				let setting = _cache[libraryID][key];
				setting.synced = true;
				setting.version = version;
			}
		},
		
		/**
		 * Used for restore-to-server
		 */
		markAllAsUnsynced: async function (libraryID) {
			var sql = "UPDATE syncedSettings SET synced=0, version=0 WHERE libraryID=?";
			await Zotero.DB.queryAsync(sql, libraryID);
			for (let key in _cache[libraryID]) {
				let setting = _cache[libraryID][key];
				setting.synced = false;
				setting.version = 0;
			}
		},
		
		set: async function (libraryID, setting, value, version = 0, synced) {
			if (typeof value == 'undefined') {
				throw new Error("Value not provided");
			}
			
			// Reject local writes the server won't accept
			if (!synced && !this.isAllowedSetting(setting)) {
				throw new Error(`Invalid synced setting '${setting}'`);
			}
			
			// Prevents a whole bunch of headache if you continue modifying the object after calling #set()
			if (Array.isArray(value)) {
				value = Array.from(value);
			}
			else if (typeof value == 'object') {
				value = Object.assign({}, value);
			}
			
			var currentValue = this.get(libraryID, setting);
			var hasCurrentValue = currentValue !== null;
			
			// Value hasn't changed
			if (value === currentValue) {
				return false;
			}
			
			var id = libraryID + '/' + setting;
			
			// A local change in a transaction can be part of an undo step, e.g. renaming a tag
			// along with its color
			if (!synced && Zotero.DB.inTransaction()) {
				Zotero.UndoHistory.stageSettingChange(libraryID, setting, currentValue, value);
			}
			
			if (hasCurrentValue) {
				var extraData = {};
				extraData[id] = {
					changed: {}
				};
				extraData[id].changed = {
					value: currentValue
				};
			}
			
			if (!hasCurrentValue) {
				var event = 'add';
				var extraData = {};
			}
			else {
				var event = 'modify';
			}
			
			synced = synced ? 1 : 0;
			version = parseInt(version);
			
			var clientVersion = await _runInTransaction(async () => {
				let clientVersion = await Zotero.Libraries.get(libraryID).incrementClientVersion();
				if (hasCurrentValue) {
					let sql = "UPDATE syncedSettings SET " + (version > 0 ? "version=?, " : "")
						+ "value=?, synced=?, clientVersion=? WHERE setting=? AND libraryID=?";
					let args = [JSON.stringify(value), synced, clientVersion, setting, libraryID];
					if (version > 0) {
						args.unshift(version);
					}
					await Zotero.DB.queryAsync(sql, args);
				}
				else {
					let sql = "INSERT INTO syncedSettings "
						+ "(setting, libraryID, value, version, synced, clientVersion) "
						+ "VALUES (?, ?, ?, ?, ?, ?)";
					await Zotero.DB.queryAsync(
						sql, [setting, libraryID, JSON.stringify(value), version, synced, clientVersion]
					);
				}
				return clientVersion;
			});

			var metadata = this.getMetadata(libraryID, setting);
			
			_cache[libraryID][setting] = {
				value,
				synced: !!synced,
				version: version > 0 || !hasCurrentValue ? version : metadata.version,
				clientVersion
			};
			
			var conflict = metadata && !metadata.synced && metadata.version < version;
			if (version > 0) {
				await this.onSyncDownload.trigger(libraryID, setting, currentValue, value, conflict);
			}
			await Zotero.Notifier.trigger(event, 'setting', [id], extraData);
			return true;
		},
		
		clear: async function (libraryID, setting, options) {
			options = options || {};
			
			var currentValue = this.get(libraryID, setting);
			var hasCurrentValue = currentValue !== null;
			
			if (!hasCurrentValue) {
				return false;
			}
			
			var id = libraryID + '/' + setting;
			
			if (Zotero.DB.inTransaction()) {
				Zotero.UndoHistory.stageSettingChange(libraryID, setting, currentValue, null);
			}
			
			var extraData = {};
			extraData[id] = {
				changed: {
					value: currentValue
				}
			};
			if (options.skipDeleteLog) {
				extraData[id].skipDeleteLog = true;
			}
			
			await _runInTransaction(async () => {
				await Zotero.Libraries.get(libraryID).incrementClientVersion();
				let sql = "DELETE FROM syncedSettings WHERE setting=? AND libraryID=?";
				await Zotero.DB.queryAsync(sql, [setting, libraryID]);
			});
			
			delete _cache[libraryID][setting];
			
			await Zotero.Notifier.trigger('delete', 'setting', [id], extraData);
			return true;
		}
	};
	
	async function _runInTransaction(func) {
		if (Zotero.DB.inTransaction()) {
			return func();
		}
		return Zotero.DB.executeTransaction(func);
	}
	
	return module;
}());
