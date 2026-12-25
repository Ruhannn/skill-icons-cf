check_svg() {
    local matches status
    if matches=$(grep -lF -- "$1" ./assets/*.svg); then
        printf '%s:\n%s\n' "$2" "$matches" >&2
        return 1
    else
        status=$?
        [[ $status -eq 1 ]] || return "$status"
    fi
}

check_svg 'data:image/png;base64' 'Embedded PNG found' || exit "$?"
check_svg '<script' 'Script tag found' || exit "$?"
