// Only a host-verified user gesture may write the current editor's document.
export function bindCurrentSave(orca, button, state, notify) {
  if (orca.document.saveCurrentButton !== true || typeof orca.on !== 'function') return false
  let pending = null
  button.setAttribute('data-orca-save-current','')
  const problem = s => s.blocked ? 'conflict' : s.readOnly ? 'readOnly' :
    s.ime ? 'imePending' : s.pendingNote ? 'notePending' : null
  orca.on('editor.flush',async()=>{
    if (!pending) return
    const reason = problem(state())
    if (reason) {
      notify(reason)
      throw Error(reason)
    }
  })
  orca.on('editor.currentSave',({status})=>{
    const s = state()
    if(status==='checking'){
      pending = {value:s.value}
      notify(problem(s)||'savingNow')
      return
    }
    if (!pending) return
    const previous=pending
    pending=null
    notify(problem(s) || (status==='failed'?'submitFailed':
      status==='saved' && previous.value===s.value?'diskSaved':'stillDirty'))
  })
  return true
}
