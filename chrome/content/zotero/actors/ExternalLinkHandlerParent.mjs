ChromeUtils.defineESModuleGetters(globalThis, {
	Zotero: "chrome://zotero/content/zotero.mjs"
});

export class ExternalLinkHandlerParent extends JSWindowActorParent {
	async receiveMessage({ name, data }) {
		switch (name) {
			case "launchURL": {
				// Open local files only through the file-link checks, which ask first
				if (/^\s*file:/i.test(data)) {
					let zp = Zotero.getMainWindow()?.ZoteroPane;
					if (!zp) {
						Zotero.warn(`Not opening file URL '${data}' from link`);
						return;
					}
					zp.loadLinkURI(data);
					return;
				}
				Zotero.launchURL(data);
				return;
			}
		}
	}
}
