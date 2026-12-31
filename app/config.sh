DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Version of Gecko to build with
GECKO_VERSION_MAC="153.9.0esr"
GECKO_VERSION_LINUX="153.9.0esr"
GECKO_VERSION_WIN="153.9.0esr"
RUST_VERSION=1.94.0

# URL prefix for custom builds of Firefox components
custom_components_url="https://download.zotero.org/dev/firefox-components/"
custom_components_hash_mac="3e612e52c46434c479dc73b1eac767892bd9dcf28e60b4f5048d9f99041aa98b"
custom_components_hash_win_x64="c9d37f3896b73f3366d0e2cfe46fbe94ca6692a40e8d02718f399c3183e35957"
custom_components_hash_win_arm64="760140b0325229533340aa6c655b22e5835a6798cc780ee0cf02379dd2a11840"
custom_components_hash_win32="044fd013018ebf2ebff07f7d797cfe4f667b0a1f45ab6ddfe0134a4c6c0018ea"

APP_NAME="Zotero"
APP_ID="zotero\@zotero.org"

# Whether to sign builds
SIGN=0

# OS X Developer ID certificate information
DEVELOPER_ID=F0F1FE48DB909B263AC51C8215374D87FDC12121
# Code signing identity for local Mac builds (e.g., an "Apple Development" certificate), so that
# firewalls and other tools can identify them across rebuilds. Can also be set in the environment.
# If empty, local builds aren't signed.
ZOTERO_MAC_DEV_SIGNING_IDENTITY="${ZOTERO_MAC_DEV_SIGNING_IDENTITY:-}"
# Keychain and keychain password, if not building via the GUI
KEYCHAIN=""
KEYCHAIN_PASSWORD=""
NOTARIZATION_BUNDLE_ID=""
NOTARIZATION_USER=""
NOTARIZATION_TEAM_ID=""
NOTARIZATION_PASSWORD=""
# Name of a notarytool keychain profile (see `xcrun notarytool store-credentials`), e.g., for an
# App Store Connect API key -- used instead of the Apple ID settings above if set
NOTARIZATION_PROFILE=""

# Paths for Windows installer build
NSIS_DIR='C:\Program Files (x86)\NSIS\'

SIGNTOOL_DELAY=5

# Directory for unpacked binaries
STAGE_DIR="$DIR/staging"
# Directory for packed binaries
DIST_DIR="$DIR/dist"

SOURCE_REPO_URL="https://github.com/zotero/zotero"
S3_BUCKET="zotero-download"
S3_CI_ZIP_PATH="ci/client"
S3_DIST_PATH="client"

DEPLOY_HOST="deploy.zotero"
DEPLOY_PATH="www/www-production/public/download/client"

BUILD_PLATFORMS=""
NUM_INCREMENTALS=6

# Base URL of the apt and dnf repositories that .deb and .rpm packages configure for updates.
# Leave empty to build Linux tarballs without packages.
DEB_RPM_REPO_URL="https://download.zotero.org/client"
# Public key that signs the repositories
DEB_RPM_REPO_KEY="$DIR/linux/deb-rpm/zotero-archive-keyring.asc"

if [ "`uname`" = "Darwin" ]; then
	shopt -s expand_aliases
fi

if [ "`uname -o 2> /dev/null`" = "Cygwin" ]; then
	export WIN_NATIVE=1
else
	export WIN_NATIVE=0
fi

# Make utilities (mar/mbsdiff) available in the path
PATH="$DIR/xulrunner/bin:$PATH"

if [ -f "$DIR/config-custom.sh" ]; then
	. "$DIR/config-custom.sh"
fi

unset DIR
