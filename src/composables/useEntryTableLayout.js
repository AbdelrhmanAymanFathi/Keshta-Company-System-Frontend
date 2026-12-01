// Shared layout contract for the multi-row entry modals (transport, supplies,
// extracts, equipment logs, payments).  The matching CSS lives in
// src/assets/main.css so every modal gets the same opaque sticky header, an
// independent scrolling table area of at least 200px, and a footer that is a
// sibling of the scroll area instead of living inside it.
export const ENTRY_TABLE_SHELL_CLASS = 'entry-table-shell'
export const ENTRY_TABLE_SCROLL_CLASS = 'entry-table-scroll'
export const ENTRY_TABLE_CLASS = 'entry-table'
export const ENTRY_TABLE_HEADER_CLASS = 'entry-table-header'
export const ENTRY_MODAL_FOOTER_CLASS = 'entry-modal-footer'
export const ENTRY_SUMMARY_CLASS = 'entry-summary'

export function useEntryTableLayout() {
  return {
    shellClass: ENTRY_TABLE_SHELL_CLASS,
    scrollClass: ENTRY_TABLE_SCROLL_CLASS,
    tableClass: ENTRY_TABLE_CLASS,
    headerClass: ENTRY_TABLE_HEADER_CLASS,
    footerClass: ENTRY_MODAL_FOOTER_CLASS,
    summaryClass: ENTRY_SUMMARY_CLASS,
  }
}
