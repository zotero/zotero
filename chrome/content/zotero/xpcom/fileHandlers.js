/*
    ***** BEGIN LICENSE BLOCK *****
    
    Copyright © 2018 Center for History and New Media
                     George Mason University, Fairfax, Virginia, USA
                     https://zotero.org
    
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

 

Zotero.FileHandlers = {
	async open(item, params) {
		let { location, openInWindow = false, window: ownerWindow, fromLink = false } = params || {};
		
		let path = await item.getFilePathAsync();
		if (!path) {
			Zotero.warn(`File not found: ${item.attachmentPath}`);
			return false;
		}
		
		Zotero.debug('Opening ' + path);
		
		let readerType = item.attachmentReaderType;
		
		// Not a file that we/external readers handle with page number support -
		// just open it with the system handler
		if (!readerType) {
			Zotero.debug('No associated reader type -- launching default application');
			if (!this.canLaunch(path, { libraryID: item.libraryID, fromLink, window: ownerWindow })) {
				return false;
			}
			Zotero.launchFile(path);
			return true;
		}
		
		let handler = Zotero.Prefs.get(`fileHandler.${readerType}`);
		if (!handler) {
			Zotero.debug('No external handler for ' + readerType + ' -- opening in Zotero');
			await Zotero.Reader.open(item.id, location, {
				openInWindow,
				allowDuplicate: openInWindow,
				window: ownerWindow
			});
			return true;
		}

		let systemHandler = this._getSystemHandler(item.attachmentContentType);

		if (handler === 'system') {
			handler = systemHandler;
			Zotero.debug(`System handler is ${handler}`);
		}
		else {
			Zotero.debug(`Custom handler is ${handler}`);
		}
		
		let handlers;
		if (this._mockHandlers) {
			handlers = this._mockHandlers[readerType];
		}
		else if (Zotero.isMac) {
			handlers = this._handlersMac[readerType];
		}
		else if (Zotero.isWin) {
			handlers = this._handlersWin[readerType];
		}
		else if (Zotero.isLinux) {
			handlers = this._handlersLinux[readerType];
		}
		
		let page;
		if (location) {
			let pageIndex;
			if (location.pageIndex) {
				pageIndex = location.pageIndex;
			}
			// If caller didn't pass a pageIndex but passed an annotation,
			// look up its pageIndex so we can pass that to external readers
			else if (location.annotationID) {
				let annotation = Zotero.Items.getByLibraryAndKey(item.libraryID, location.annotationID);
				if (annotation && annotation.isAnnotation() && annotation.parentItemID === item.id) {
					pageIndex = JSON.parse(annotation.annotationPosition).pageIndex;
				}
			}
			
			if (typeof pageIndex == 'string' && /^\d+$/.test(pageIndex)) {
				pageIndex = parseInt(pageIndex);
			}
			// Add 1 to page index for external readers
			if (Number.isSafeInteger(pageIndex) && pageIndex >= 0) {
				page = pageIndex + 1;
			}
			else if (pageIndex !== undefined) {
				Zotero.debug(`Ignoring invalid page index ${JSON.stringify(pageIndex)}`, 2);
			}
		}
		
		// If there are handlers for this platform and this reader type...
		if (handlers) {
			// First try to open with the custom handler
			if (handler) {
				try {
					for (let [i, { name, open }] of handlers.entries()) {
						if (name.test(handler)) {
							Zotero.debug('Opening with handler ' + i);
							await open(handler, { filePath: path, location, page });
							return true;
						}
					}
				}
				catch (e) {
					Zotero.logError(e);
				}
			}

			// If we get here, we don't have special handling for the custom
			// handler that the user has set. If we have a location, we really
			// want to open with something we know how to pass a page number to,
			// so we'll see if we know how to do that for the system handler.
			if (location) {
				try {
					if (systemHandler && handler !== systemHandler) {
						Zotero.debug(`Custom handler did not match -- falling back to system handler ${systemHandler}`);
						handler = systemHandler;
						for (let [i, { name, open }] of handlers.entries()) {
							if (name.test(handler)) {
								Zotero.debug('Opening with handler ' + i);
								await open(handler, { filePath: path, location, page });
								return true;
							}
						}
					}
				}
				catch (e) {
					Zotero.logError(e);
				}

				// And lastly, the fallback handler for this platform/reader type,
				// if we have one
				let fallback = handlers.find(h => h.fallback);
				if (fallback) {
					try {
						Zotero.debug('Opening with fallback');
						await fallback.open(null, { filePath: path, location, page });
						return true;
					}
					catch (e) {
						// Don't log error if fallback fails
						// Just move on and try system handler
					}
				}
			}
		}
		
		Zotero.debug("Opening handler without page number");
		
		handler = handler || systemHandler;
		if (handler) {
			if (Zotero.isMac) {
				Zotero.Utilities.Internal.Environment.clearMozillaVariables();
				try {
					await Zotero.Utilities.Internal.exec('/usr/bin/open', ['-a', handler, path]);
					return true;
				}
				catch (e) {
					Zotero.logError(e);
				}
			}
			
			try {
				if (await IOUtils.exists(handler)) {
					Zotero.debug(`Opening with handler ${handler}`);
					Zotero.launchFileWithApplication(path, handler);
					return true;
				}
			}
			catch (e) {
				Zotero.logError(e);
			}
			Zotero.logError(`${handler} not found`);
		}
		
		Zotero.debug('Launching file normally');
		if (!this.canLaunch(path, { libraryID: item.libraryID, fromLink, window: ownerWindow })) {
			return false;
		}
		Zotero.launchFile(path);
		return true;
	},

	/**
	 * Check whether a file can be launched, asking first if necessary
	 *
	 * - Executables, including macOS app bundles: refused
	 * - Other files and folders: confirmed when opened from a link outside My Library
	 *
	 * @param {String} path
	 * @param {Object} options
	 * @param {Number} [options.libraryID] - Library the file is opened from
	 * @param {Boolean} [options.fromLink]
	 * @param {Boolean} [options.skipConfirm] - Don't ask, because the caller already asked
	 * @param {Window} [options.window]
	 * @return {Boolean}
	 */
	canLaunch(path, { libraryID, fromLink, skipConfirm, window: win }) {
		win = win || Zotero.getMainWindow();
		let filename = PathUtils.filename(path);
		let title = Zotero.ftl.formatValueSync('attachment-open-from-link-title');
		let file = Zotero.File.pathToFile(path);
		if (this._isExecutable(file)) {
			Zotero.warn(`Not opening executable file '${path}'`);
			Services.prompt.alert(
				win,
				title,
				Zotero.ftl.formatValueSync('attachment-open-executable', { filename })
			);
			return false;
		}
		if (!fromLink || skipConfirm || libraryID == Zotero.Libraries.userLibraryID) {
			return true;
		}
		let index = Zotero.Prompt.confirm({
			window: win,
			title,
			text: Zotero.ftl.formatValueSync('attachment-open-from-link-confirm', { filename }),
			button0: Zotero.ftl.formatValueSync('attachment-open-from-link-button'),
			button1: Zotero.Prompt.BUTTON_TITLE_CANCEL,
			defaultButton: 1,
			buttonDelay: true
		});
		return index == 0;
	},
	
	/**
	 * Check whether the OS would run a file rather than open it in another application
	 *
	 * On macOS and Linux, folders have the execute bit, and so does every file on a volume
	 * that doesn't store permissions (e.g., FAT, exFAT, or a network share). The OS opens a
	 * file with a document extension in the application for its type, so the execute bit is
	 * ignored only for a file that has one and doesn't have the contents of a script or
	 * binary.
	 *
	 * @param {nsIFile} file
	 * @return {Boolean}
	 */
	_isExecutable(file) {
		if (!file.isExecutable() || this._isFolder(file)) {
			return false;
		}
		// Windows executables, macOS packages, and files that are executable without the
		// execute bit
		if (Zotero.isWin || file.isDirectory() || !(file.permissions & 0o111)) {
			return true;
		}
		let filename = file.leafName;
		let dotPos = filename.lastIndexOf('.');
		if (dotPos <= 0) {
			return true;
		}
		if (!this._documentExtensions.has(filename.substring(dotPos + 1).toLowerCase())) {
			return true;
		}
		return this._hasExecutableSignature(file);
	},
	
	_documentExtensions: new Set([
		// Images
		'jpg',
		'jpeg',
		'png',
		'gif',
		'tif',
		'tiff',
		'bmp',
		'webp',
		'heic',
		'heif',
		'svg',
		// Documents and e-books
		'pdf',
		'epub',
		'djvu',
		'mobi',
		'azw3',
		// Word processing
		'doc',
		'docx',
		'dot',
		'dotx',
		'odt',
		'rtf',
		// Spreadsheets
		'xls',
		'xlsx',
		'xlt',
		'xltx',
		'ods',
		'csv',
		'tsv',
		// Presentations
		'ppt',
		'pptx',
		'pot',
		'potx',
		'pps',
		'ppsx',
		'odp',
		// Text
		'txt',
		'md',
		'tex',
		'bib',
		'ris',
		'html',
		'htm',
		'xml',
		'json',
		// Audio
		'mp3',
		'm4a',
		'wav',
		'aif',
		'aiff',
		'flac',
		'ogg',
		'opus',
		// Video
		'mp4',
		'm4v',
		'mov',
		'avi',
		'mkv',
		'webm',
		// Archives
		'zip'
	]),
	
	/**
	 * @param {nsIFile} file
	 * @return {Boolean} - Whether the file starts with a shebang or an ELF or Mach-O header.
	 *     A file that can't be read counts as having one.
	 */
	_hasExecutableSignature(file) {
		let signatures = [
			// #!
			[0x23, 0x21],
			// ELF
			[0x7F, 0x45, 0x4C, 0x46],
			// Mach-O, 32-bit and 64-bit in either byte order
			[0xFE, 0xED, 0xFA, 0xCE],
			[0xFE, 0xED, 0xFA, 0xCF],
			[0xCE, 0xFA, 0xED, 0xFE],
			[0xCF, 0xFA, 0xED, 0xFE],
			// Mach-O universal binary
			[0xCA, 0xFE, 0xBA, 0xBE],
			[0xCA, 0xFE, 0xBA, 0xBF]
		];
		let bytes;
		let fis = Cc["@mozilla.org/network/file-input-stream;1"]
			.createInstance(Ci.nsIFileInputStream);
		try {
			fis.init(file, 0x01, 0, 0);
			let bis = Cc["@mozilla.org/binaryinputstream;1"]
				.createInstance(Ci.nsIBinaryInputStream);
			bis.setInputStream(fis);
			bytes = bis.readByteArray(Math.min(4, bis.available()));
		}
		catch (e) {
			Zotero.logError(e);
			return true;
		}
		finally {
			fis.close();
		}
		return signatures.some(sig => sig.every((byte, i) => bytes[i] === byte));
	},
	
	/**
	 * @param {nsIFile} file
	 * @return {Boolean} - Whether the file is a directory other than a macOS package
	 */
	_isFolder(file) {
		if (!file.isDirectory()) {
			return false;
		}
		if (Zotero.isMac) {
			return !file.QueryInterface(Ci.nsILocalFileMac).isPackage();
		}
		return true;
	},
	
	_handlersMac: {
		// Scripts get file paths and page numbers as arguments of an `on run argv`
		// handler, and the app path as a quoted string literal
		pdf: [
			{
				name: /Preview/,
				fallback: true,
				async open(appPath, { filePath, page }) {
					await Zotero.Utilities.Internal.exec('/usr/bin/open', ['-a', "Preview", filePath]);
					if (page !== undefined) {
						// Go to page using AppleScript
						let args = [
							'-e', 'on run argv',
							'-e', 'tell app "Preview" to activate',
							'-e', 'tell app "System Events" to keystroke "g" using {option down, command down}',
							'-e', 'tell app "System Events" to keystroke (item 1 of argv)',
							'-e', 'tell app "System Events" to keystroke return',
							'-e', 'end run',
							String(page)
						];
						await Zotero.Utilities.Internal.exec('/usr/bin/osascript', args);
					}
				},
			},
			{
				name: /Adobe Acrobat/,
				async open(appPath, { filePath, page }) {
					await Zotero.Utilities.Internal.exec('/usr/bin/open', ['-a', appPath, filePath]);
					if (page !== undefined) {
						// Go to page using AppleScript
						let app = Zotero.FileHandlers._quoteAppleScriptString(appPath);
						let args = [
							'-e', 'on run argv',
							'-e', `tell app ${app} to activate`,
							'-e', 'tell app "System Events" to keystroke "n" using {command down, shift down}',
							'-e', 'tell app "System Events" to keystroke (item 1 of argv)',
							'-e', 'tell app "System Events" to keystroke return',
							'-e', 'end run',
							String(page)
						];
						await Zotero.Utilities.Internal.exec('/usr/bin/osascript', args);
					}
				}
			},
			{
				name: /Skim/,
				async open(appPath, { filePath, page }) {
					let app = Zotero.FileHandlers._quoteAppleScriptString(appPath);
					let script = [
						'on run argv',
						`tell app ${app} to activate`,
						`tell app ${app} to open (item 1 of argv)`
					];
					let argv = [filePath];
					if (page !== undefined) {
						script.push(`tell document (item 2 of argv) of application ${app} to go to page ((item 3 of argv) as integer)`);
						argv.push(PathUtils.filename(filePath), String(page));
					}
					script.push('end run');
					let args = script.flatMap(line => ['-e', line]).concat(argv);
					await Zotero.Utilities.Internal.exec('/usr/bin/osascript', args);
				}
			},
			{
				name: /PDF Expert/,
				async open(appPath, { filePath, page }) {
					await Zotero.Utilities.Internal.exec('/usr/bin/open', ['-a', appPath, filePath]);
					// Go to page using AppleScript (same as Preview)
					let app = Zotero.FileHandlers._quoteAppleScriptString(appPath);
					let args = [
						'-e', 'on run argv',
						'-e', `tell app ${app} to activate`
					];
					if (page !== undefined) {
						args.push(
							'-e', 'tell app "System Events" to keystroke "g" using {option down, command down}',
							'-e', 'tell app "System Events" to keystroke (item 1 of argv)',
							'-e', 'tell app "System Events" to keystroke return'
						);
					}
					args.push('-e', 'end run');
					if (page !== undefined) {
						args.push(String(page));
					}
					await Zotero.Utilities.Internal.exec('/usr/bin/osascript', args);
				}
			},
		],
		epub: [
			{
				name: /Calibre/i,
				async open(appPath, { filePath, location }) {
					if (!appPath.endsWith('ebook-viewer.app')) {
						appPath += '/Contents/ebook-viewer.app';
					}
					let args = ['-a', appPath, filePath];
					if (location?.position?.value) {
						args.push('--args', '--open-at=' + location.position.value);
					}
					await Zotero.Utilities.Internal.exec('/usr/bin/open', args);
				}
			},
		]
	},

	_handlersWin: {
		pdf: [
			{
				name: new RegExp(''), // Match any handler
				async open(appPath, { filePath, page }) {
					let args = [filePath];
					if (page !== undefined) {
						// Include flags to open the PDF on a given page in various apps
						//
						// Adobe Acrobat: http://partners.adobe.com/public/developer/en/acrobat/PDFOpenParameters.pdf
						// PDF-XChange: http://help.tracker-software.com/eu/default.aspx?pageid=PDFXView25:command_line_options
						args.unshift('/A', 'page=' + page);
					}
					await Zotero.FileHandlers._checkAndExecWithoutBlocking(appPath, args);
				}
			}
		],
		epub: [
			{
				name: /Calibre/i,
				async open(appPath, { filePath, location }) {
					if (appPath.toLowerCase().endsWith('calibre.exe')) {
						appPath = appPath.slice(0, -11) + 'ebook-viewer.exe';
					}
					let args = [filePath];
					if (location?.position?.value) {
						args.push('--open-at=' + location.position.value);
					}
					await Zotero.FileHandlers._checkAndExecWithoutBlocking(appPath, args);
				}
			}
		]
	},

	_handlersLinux: {
		pdf: [
			{
				name: /evince|okular/i,
				fallback: true,
				async open(appPath, { filePath, page }) {
					if (appPath) {
						switch (appPath.toLowerCase()) {
							case 'okular':
								appPath = '/usr/bin/okular';
								break;

							// It's "Document Viewer" on stock Ubuntu
							case 'document viewer':
							case 'evince':
								appPath = '/usr/bin/evince';
								break;
						}
					}
					else if (await IOUtils.exists('/usr/bin/okular')) {
						appPath = '/usr/bin/okular';
					}
					else if (await IOUtils.exists('/usr/bin/evince')) {
						appPath = '/usr/bin/evince';
					}
					else {
						throw new Error('No PDF reader found');
					}

					// TODO: Try to get default from mimeapps.list, etc., in case system default is okular
					// or evince somewhere other than /usr/bin

					let args = [filePath];
					if (page !== undefined) {
						args.unshift('-p', page);
					}
					await Zotero.FileHandlers._checkAndExecWithoutBlocking(appPath, args);
				}
			}
		],
		epub: [
			{
				name: /calibre/i,
				async open(appPath, { filePath, location }) {
					if (appPath.toLowerCase().endsWith('calibre')) {
						appPath = appPath.slice(0, -7) + 'ebook-viewer';
					}
					let args = [filePath];
					if (location?.position?.value) {
						args.push('--open-at=' + location.position.value);
					}
					await Zotero.FileHandlers._checkAndExecWithoutBlocking(appPath, args);
				}
			}
		]
	},

	_getSystemHandler(mimeType) {
		if (Zotero.isWin) {
			return this._getSystemHandlerWin(mimeType);
		}
		else {
			return this._getSystemHandlerPOSIX(mimeType);
		}
	},
	
	_getSystemHandlerWin(mimeType) {
		// Resolve the default handler via the OS shell, which reflects the
		// user's effective choice regardless of where Windows stores it
		var executable;
		try {
			let extension = Zotero.MIME.getPrimaryExtension(mimeType);
			let mimeService = Cc["@mozilla.org/mime;1"].getService(Ci.nsIMIMEService);
			let mimeInfo = mimeService.getFromTypeAndExtension(mimeType, extension);
			executable = mimeInfo.defaultExecutable;
		}
		catch (e) {
			Zotero.debug("Couldn't get default executable for " + mimeType, 2);
			Zotero.debug(e, 2);
			return false;
		}
		// A Microsoft Store app resolves to its DelegateExecute COM server
		// (a DLL), which can't be launched directly -- return false so that
		// the file is opened with the system default via ShellExecute
		if (!executable.path.toLowerCase().endsWith('.exe')) {
			Zotero.debug(`Default handler ${executable.path} isn't directly launchable`);
			return false;
		}
		return executable.path;
	},
	
	_getSystemHandlerPOSIX(mimeType) {
		var handlerService = Cc["@mozilla.org/uriloader/handler-service;1"]
			.getService(Ci.nsIHandlerService);
		var handlers = handlerService.enumerate();
		var handler;
		while (handlers.hasMoreElements()) {
			let handlerInfo = handlers.getNext().QueryInterface(Ci.nsIHandlerInfo);
			if (handlerInfo.type == mimeType) {
				handler = handlerInfo;
				break;
			}
		}
		if (!handler) {
			// We can't get the name of the system default handler unless we add an entry
			Zotero.debug("Default handler not found -- adding default entry");
			let mimeService = Components.classes["@mozilla.org/mime;1"]
				.getService(Components.interfaces.nsIMIMEService);
			let mimeInfo = mimeService.getFromTypeAndExtension(mimeType, "");
			mimeInfo.preferredAction = 4;
			mimeInfo.alwaysAskBeforeHandling = false;
			handlerService.store(mimeInfo);

			// And once we do that, we can get the name (but not the path, unfortunately)
			let handlers = handlerService.enumerate();
			while (handlers.hasMoreElements()) {
				let handlerInfo = handlers.getNext().QueryInterface(Ci.nsIHandlerInfo);
				if (handlerInfo.type == mimeType) {
					handler = handlerInfo;
					break;
				}
			}
		}
		if (handler) {
			Zotero.debug(`Default handler is ${handler.defaultDescription}`);
			return handler.defaultDescription;
		}
		return false;
	},

	/**
	 * @param {String} str
	 * @return {String} - AppleScript string literal, including quotes
	 */
	_quoteAppleScriptString(str) {
		return '"' + str.replace(/[\\"]/g, '\\$&') + '"';
	},

	/**
	 * Check that a command exists and is executable, and run without waiting
	 * for it to finish
	 */
	async _checkAndExecWithoutBlocking(command, args) {
		// Run the same checks that exec() runs so that we reject if the
		// executable doesn't exist or isn't actually executable
		if (!(await OS.File.exists(command))) {
			throw new Error(`${command} not found`);
		}
		if (!Zotero.File.pathToFile(command).isExecutable()) {
			throw new Error(`${command} is not an executable`);
		}
		
		Zotero.Utilities.Internal.Environment.clearMozillaVariables();
		
		// Do not await
		Zotero.Utilities.Internal.exec(command, args);
	},
};

Zotero.OpenPDF = {
	openToPage: async function (pathOrItem, page, annotationKey) {
		Zotero.warn('Zotero.OpenPDF.openToPage() is deprecated -- use Zotero.FileHandlers.open()');
		if (typeof pathOrItem === 'string') {
			throw new Error('Zotero.OpenPDF.openToPage() requires an item -- update your code!');
		}
		
		await Zotero.FileHandlers.open(pathOrItem, {
			location: {
				annotationID: annotationKey,
				pageIndex: page,
			}
		});
	}
};
