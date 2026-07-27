/**
 * HTML escaping utility to prevent XSS in template literals.
 */
export function escapeHTML(value: string | number | null | undefined): string {
    return String(value || '').replace(
        /[&<>"']/g,
        (char: string): string =>
            ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                '\u0027': '&#39;',
            })[char] || char
    );
}
