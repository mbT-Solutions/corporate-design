function read_version {
    local field='(0|[1-9][0-9]*)'
    local version
    if [[ ! -f Version.txt || ! -r Version.txt ]]; then
        echo "Missing or unreadable Version.txt" >&2
        return 14
    fi

    # Read through EOF, rejecting embedded NULs and allowing one final newline.
    if IFS= read -r -d '' version < Version.txt ||
        [[ ! "${version%$'\n'}" =~ ^v$field\.$field\.$field$ ]]; then
        echo "Version.txt must contain one vMAJOR.MINOR.PATCH line without leading zeros." >&2
        return 1
    fi
    printf '%s\n' "${version%$'\n'}"
}
