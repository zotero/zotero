#!/bin/sh
# sudo-free per-user installer for Zotero on Linux.
# Works with sh, bash and zsh (POSIX shell script).
# Usage: curl -fsSL https://raw.githubusercontent.com/zotero/zotero/main/install.sh | sh

set -eu

APP_NAME="Zotero"
INSTALL_DIR="${ZOTERO_INSTALL_DIR:-$HOME/.local/opt/zotero}"
BIN_DIR="${XDG_BIN_HOME:-$HOME/.local/bin}"
DATA_DIR="${XDG_DATA_HOME:-$HOME/.local/share}"
DESKTOP_DIR="$DATA_DIR/applications"
DESKTOP_FILE="$DESKTOP_DIR/zotero.desktop"
BIN_LINK="$BIN_DIR/zotero"
VERSION=""
UNINSTALL=0
ACTION="install"

usage() {
	cat <<EOF
Install Zotero for the current user without sudo.

Usage: install.sh [options]

Options:
  --version <ver>   Install a specific Zotero version (default: latest)
  --dir <path>      Install directory (default: ~/.local/opt/zotero)
  --uninstall       Remove Zotero (keeps your library in ~/Zotero)
  -h, --help        Show this help

Install locations:
  application   $INSTALL_DIR
  launcher      $BIN_LINK
  menu entry    $DESKTOP_FILE
EOF
}

die() {
	printf 'error: %s\n' "$*" >&2
	exit 1
}

info() {
	printf '==> %s\n' "$*"
}

warn() {
	printf 'warning: %s\n' "$*" >&2
}

need_cmd() {
	command -v "$1" >/dev/null 2>&1 || die "'$1' is required but was not found in PATH"
}

download() {
	# download <url> <output-file>
	if command -v curl >/dev/null 2>&1; then
		curl -fsSL --retry 2 -o "$2" "$1"
	elif command -v wget >/dev/null 2>&1; then
		wget -q -O "$2" "$1"
	else
		die "'curl' or 'wget' is required but neither was found in PATH"
	fi
}

detect_arch() {
	case "$(uname -m)" in
		x86_64|amd64) printf 'x86_64' ;;
		aarch64|arm64) printf 'arm64' ;;
		*) die "unsupported architecture: $(uname -m) (only x86_64 and arm64 are supported)" ;;
	esac
}

extract_archive() {
	# extract_archive <archive> <destination-dir>
	case "$1" in
		*.tar.xz)
			need_cmd xz
			tar -xJf "$1" -C "$2"
			;;
		*.tar.bz2)
			need_cmd bzip2
			tar -xjf "$1" -C "$2"
			;;
		*.tar.gz|*.tgz)
			tar -xzf "$1" -C "$2"
			;;
		*)
			die "unsupported archive format: $1"
			;;
	esac
}

find_extracted_dir() {
	# find_extracted_dir <extract-root>
	for entry in "$1"/*; do
		if [ -d "$entry" ]; then
			printf '%s' "$entry"
			return 0
		fi
	done
	die "could not find the extracted Zotero directory"
}

write_desktop_file() {
	# write_desktop_file <app-dir>
	sed \
		-e "s|^Exec=.*|Exec=\"$1/zotero\" -url %U|" \
		-e "s|^Icon=.*|Icon=$1/icons/icon128.png|" \
		"$1/zotero.desktop" > "$DESKTOP_FILE"
	chmod 644 "$DESKTOP_FILE"
}

do_uninstall() {
	info "Uninstalling Zotero from $INSTALL_DIR"
	if [ -L "$BIN_LINK" ] || [ -f "$BIN_LINK" ]; then
		rm -f "$BIN_LINK"
	fi
	if [ -f "$DESKTOP_FILE" ] || [ -L "$DESKTOP_FILE" ]; then
		rm -f "$DESKTOP_FILE"
	fi
	if [ -d "$INSTALL_DIR" ]; then
		rm -rf "$INSTALL_DIR"
	fi
	info "Done. Your library and settings in ~/Zotero were left untouched."
}

do_install() {
	arch="$(detect_arch)"
	need_cmd tar

	if [ -z "$VERSION" ]; then
		url="https://www.zotero.org/download/client/dl?channel=release&platform=linux-$arch"
	else
		case "$VERSION" in
			*[!0-9.]*|"") die "invalid version: $VERSION (expected e.g. 7.0.15)" ;;
		esac
		url="https://download.zotero.org/client/release/$VERSION/Zotero-${VERSION}_linux-$arch.tar.xz"
	fi

	if [ -e "$INSTALL_DIR" ] && [ -n "$(ls -A "$INSTALL_DIR" 2>/dev/null)" ]; then
		if [ ! -f "$INSTALL_DIR/zotero-bin" ]; then
			die "$INSTALL_DIR exists and does not look like a Zotero installation; choose another --dir"
		fi
		info "Updating existing installation in $INSTALL_DIR"
	else
		info "Installing Zotero into $INSTALL_DIR"
	fi

	workdir="$(mktemp -d "${TMPDIR:-/tmp}/zotero-install.XXXXXX")"
	trap 'rm -rf "$workdir"' EXIT
	trap 'exit 1' HUP INT TERM
	archive="$workdir/zotero.tar.xz"
	mkdir -p "$workdir/extract"

	info "Downloading Zotero from zotero.org"
	if ! download "$url" "$archive"; then
		if [ -n "$VERSION" ]; then
			# Older releases were published as .tar.bz2
			archive="$workdir/zotero.tar.bz2"
			url="https://download.zotero.org/client/release/$VERSION/Zotero-${VERSION}_linux-$arch.tar.bz2"
			download "$url" "$archive" || die "failed to download Zotero $VERSION"
		else
			die "failed to download Zotero"
		fi
	fi

	info "Extracting"
	extract_archive "$archive" "$workdir/extract"
	src_dir="$(find_extracted_dir "$workdir/extract")"
	[ -x "$src_dir/zotero" ] || die "downloaded archive does not contain a Zotero installation"

	mkdir -p "$INSTALL_DIR"
	# Replace the old application files, keeping the install directory itself.
	for entry in "$INSTALL_DIR"/* "$INSTALL_DIR"/.[!.]* "$INSTALL_DIR"/..?*; do
		if [ -e "$entry" ] || [ -L "$entry" ]; then
			rm -rf "$entry"
		fi
	done
	for entry in "$src_dir"/* "$src_dir"/.[!.]* "$src_dir"/..?*; do
		if [ -e "$entry" ] || [ -L "$entry" ]; then
			cp -a "$entry" "$INSTALL_DIR/"
		fi
	done

	[ -f "$INSTALL_DIR/zotero.desktop" ] || die "Zotero installation is missing zotero.desktop"
	mkdir -p "$DESKTOP_DIR" "$BIN_DIR"
	write_desktop_file "$INSTALL_DIR"
	ln -sfn "$INSTALL_DIR/zotero" "$BIN_LINK"

	if command -v update-desktop-database >/dev/null 2>&1; then
		update-desktop-database "$DESKTOP_DIR" >/dev/null 2>&1 || true
	fi

	info "Installed Zotero successfully"
	printf '    application: %s\n' "$INSTALL_DIR"
	printf '    launcher:    %s\n' "$BIN_LINK"
	printf '    menu entry:  %s\n' "$DESKTOP_FILE"
	case ":$PATH:" in
		*":$BIN_DIR:"*) ;;
		*) warn "$BIN_DIR is not in your PATH; run Zotero from your application menu or add it to PATH" ;;
	esac
}

while [ $# -gt 0 ]; do
	case "$1" in
		--version)
			[ $# -ge 2 ] || die "--version requires a value"
			VERSION="$2"
			shift 2
			;;
		--dir)
			[ $# -ge 2 ] || die "--dir requires a value"
			INSTALL_DIR="$2"
			shift 2
			;;
		--uninstall)
			ACTION="uninstall"
			shift
			;;
		-h|--help)
			usage
			exit 0
			;;
		*)
			die "unknown option: $1 (try --help)"
			;;
	esac
done

case "$ACTION" in
	uninstall) do_uninstall ;;
	install) do_install ;;
esac
