/*
    ***** BEGIN LICENSE BLOCK *****
    
    Copyright © 2026 Corporation for Digital Scholarship
                     Falls Church, Virginia, USA
                     https://www.zotero.org
    
    This file is part of Zotero.
    
    Zotero is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License as published by
    the Free Software Foundation, either version 3 of the License, or
    (at your option) any later version.
    
    Zotero is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
    GNU Affero General Public License for more details.
    
    You should have received a copy of the GNU Affero General Public License
    along with Zotero. If not, see <http://www.gnu.org/licenses/>.
    
    ***** END LICENSE BLOCK *****
*/

/**
 * State shared by the banners shown above the tab deck in every main window
 */
Zotero.Banners = {
	_postUpgradeRemindAfter: 0,
	_postUpgradeTimer: null,
	_storageQuotaErrors: new Map(),
	
	/**
	 * Collapse a banner container in every main window
	 */
	hide(containerID) {
		for (let win of Zotero.getMainWindows()) {
			win.document.getElementById(containerID)?.setAttribute('collapsed', true);
		}
	},
	
	isPostUpgradeBannerDeferred() {
		return Date.now() < this._postUpgradeRemindAfter;
	},
	
	/**
	 * Hide the post-upgrade banner in every window for the rest of the session or 24 hours,
	 * whichever comes first
	 */
	deferPostUpgradeBanner() {
		const DELAY = 1000 * 60 * 60 * 24;
		this.hide('post-upgrade-container');
		this._postUpgradeRemindAfter = Date.now() + DELAY;
		if (this._postUpgradeTimer) {
			clearTimeout(this._postUpgradeTimer);
		}
		this._postUpgradeTimer = setTimeout(() => {
			this._postUpgradeTimer = null;
			for (let win of Zotero.getMainWindows()) {
				win.ZoteroPane?.showPostUpgradeBanner();
			}
		}, DELAY);
	},
	
	/**
	 * Track which libraries are over their Zotero Storage quota after a sync and update the
	 * storage quota banner in every main window
	 *
	 * @param {Error[]} errors - Parsed errors from the sync
	 * @param {Integer[]} fileSyncedLibraryIDs - Libraries whose file sync finished
	 */
	updateStorageQuota(errors, fileSyncedLibraryIDs) {
		for (let libraryID of fileSyncedLibraryIDs) {
			this._storageQuotaErrors.delete(libraryID);
		}
		for (let e of errors) {
			if (e.error == Zotero.Error.ERROR_ZFS_OVER_QUOTA && e.libraryID) {
				this._storageQuotaErrors.set(e.libraryID, e);
			}
		}
		for (let win of Zotero.getMainWindows()) {
			win.ZoteroPane?.updateStorageQuotaBanner();
		}
	},
	
	/**
	 * @return {Integer[]} - IDs of libraries to show in the storage quota banner, or an empty
	 *     array if the banner shouldn't be shown
	 */
	getStorageQuotaBannerLibraryIDs() {
		const DELAY = 60 * 60 * 24 * 7;
		if (!Zotero.Sync.Storage.Local.storageQuotaBanner) {
			return [];
		}
		let lastDisplayed = Zotero.Prefs.get('sync.reminder.storageQuota.lastDisplayed');
		if (lastDisplayed > Math.round(Date.now() / 1000) - DELAY) {
			return [];
		}
		return [...this._storageQuotaErrors.keys()].filter(id => Zotero.Libraries.exists(id));
	},
	
	/**
	 * Hide the storage quota banner in every window for seven days, and show the quota errors in
	 * the sync error icon instead
	 */
	deferStorageQuotaBanner() {
		this.hide('storage-quota-container');
		Zotero.Prefs.set('sync.reminder.storageQuota.lastDisplayed', Math.round(Date.now() / 1000));
		Zotero.Sync.Runner.refreshErrorIcon();
	}
};
