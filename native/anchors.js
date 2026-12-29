// Coordinates are UTF-16 offsets in the old document. A replacement is one
// contiguous run of insert/delete ops. Never look up a quote elsewhere.
function edits(delta) {
  let old = 0, next = 0, run
  const list = []
  for (const op of delta.ops) {
    if (op.retain) {
      old += op.retain
      next += op.retain
      run = null
      continue
    }
    if (!run) {
      run = {a:old, b:old, x:next, y:next}
      list.push(run)
    }
    old += op.delete || 0
    next += op.insert?.length || 0
    run.b = old
    run.y = next
  }
  return list
}

function follow({start, quote}, list, text) {
  if (start === null) return {start, quote}
  const end = start + quote.length
  let left = start, right = end
  for (const {a,b,x,y} of list) {
    const shift = (y-x) - (b-a)
    if (b <= start) { left += shift; right += shift; continue }
    if (a >= end) break
    // Replacement spanning more than this quote: the new text has no
    // unambiguous subrange. Keep the comment detached, never guess.
    if (a <= start && b >= end && (a !== start || b !== end)) return {start:null,quote}
    if (a < start) left = y
    right = b > end ? x : right + shift
  }
  if (right <= left || right-left > 2048 || right > text.length) return {start:null,quote}
  return {start:left,quote:text.slice(left,right)}
}

// Quill groups nearby edits into a single history entry, and creates a new
// entry on the opposite stack before applying undo/redo. Key by those actual
// objects, not by text, so duplicates and branched history cannot collide.
export function trackAnchors(q, getNotes) {
  const history = q.history, records = new WeakMap()
  const snapshot = () => new Map(getNotes().map(n=>[n,{start:n.start,quote:n.quote}]))
  const record = history.record, change = history.change
  let replay, merged
  history.record = function (delta, old) {
    const top = this.stack.undo.at(-1)
    const before = snapshot()
    record.call(this,delta,old)
    const entry = this.stack.undo.at(-1)
    const previous = top && !this.stack.undo.includes(top) ? records.get(top) : null
    merged = previous ? {before:previous.before,delta:previous.delta.compose(delta)} : null
    if (entry && entry !== top && !records.has(entry)) {
      records.set(entry,merged || {before,delta})
    }
  }
  history.change = function (from,to) {
    merged = null
    const entry = this.stack[from].at(-1)
    if (!entry) return
    replay = {to,restore:records.get(entry)?.before,original:snapshot()}
    try { change.call(this,from,to) }
    finally { replay = null }
  }
  return (delta,text)=>{
    const ops = edits(delta)
    const combined = merged && edits(merged.delta)
    for (const n of getNotes()) {
      const saved = replay?.restore?.get(n)
      const prior = merged?.before.get(n)
      let result
      if (saved && (saved.start === null || text.startsWith(saved.quote,saved.start))) result = saved
      else result = prior ? follow(prior,combined,text) : follow(n,ops,text)
      Object.assign(n,result)
    }
    if (replay) {
      const inverse = history.stack[replay.to].at(-1)
      if (inverse) records.set(inverse,{before:replay.original,delta})
    }
    merged = null
  }
}
