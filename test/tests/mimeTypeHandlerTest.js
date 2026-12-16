/*
	***** BEGIN LICENSE BLOCK *****

	Copyright © 2026 Corporation for Digital Scholarship
                     Vienna, Virginia, USA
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

describe("Zotero.MIMETypeHandler", function () {
	describe("application/x-xpinstall", function () {
		var { AddonManager } = ChromeUtils.importESModule("resource://gre/modules/AddonManager.sys.mjs");
		var httpd, baseURL;
		var addonID = 'page-install-test@zotero.org';
		
		before(async function () {
			var port;
			({ httpd, port } = await startHTTPServer());
			baseURL = `http://localhost:${port}/`;
			var xpiPath = await createTestPluginXPI({ id: addonID });
			httpd.registerContentType('xpi', 'application/x-xpinstall');
			httpd.registerFile('/test.xpi', Zotero.File.pathToFile(xpiPath));
		});
		
		after(async function () {
			await new Promise(resolve => httpd.stop(resolve));
		});
		
		it("shouldn't install a plugin from a document load", async function () {
			var newInstall = sinon.spy();
			var listener = { onNewInstall: newInstall };
			AddonManager.addInstallListener(listener);
			var logError = sinon.spy(Zotero, 'logError');
			var win;
			try {
				win = Zotero.openInViewer(baseURL + 'test.xpi');
				await waitForCallback(
					() => logError.args.some(([msg]) => String(msg).startsWith('Blocked plugin install')),
					100,
					10
				);
			}
			finally {
				logError.restore();
				AddonManager.removeInstallListener(listener);
				win?.close();
			}
			assert.isFalse(newInstall.called);
			assert.isNull(await AddonManager.getAddonByID(addonID));
		});
	});
});
