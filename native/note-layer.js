// Quill owns the editable subtree. Only paint text ranges and reserve external
// layout space with stylesheet rules; never insert badges or formats into it.
export function noteLayer(q, edit) {
  const root = q.root
  const clip = document.createElement('div')
  clip.className = 'note-clip'
  const layer = document.createElement('div')
  clip.append(layer)
  q.container.append(clip)
  const sheet = new CSSStyleSheet()
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]
  let entries = [], frame = 0

  function scroll() {
    layer.style.transform = 'translate(' + -root.scrollLeft + 'px,' + -root.scrollTop + 'px)'
  }

  // Build the selector from the actual block hierarchy, including list items.
  function selector(block) {
    let path = ''
    for (let el = block; el !== root; el = el.parentElement) {
      const index = Array.prototype.indexOf.call(el.parentElement.children, el) + 1
      path = ' > :nth-child(' + index + ')' + path
    }
    return '#editor .ql-editor' + path
  }

  function layout() {
    frame = 0
    const width = root.clientWidth
    clip.style.width = width + 'px'
    clip.style.height = root.clientHeight + 'px'
    const padding = parseFloat(getComputedStyle(root).paddingLeft)
    const groups = new Map()
    const origin = root.getBoundingClientRect()
    const left = origin.left - root.scrollLeft
    const available = Math.max(1, width - 2 * padding)
    layer.style.width = available + 'px'
    for (const item of entries) {
      const block = item.block
      if (!root.contains(block)) continue
      if (!groups.has(block)) groups.set(block, [])
      groups.get(block).push(item)
    }
    // Read all sizes first, then reserve the sum of wrapped badge heights.
    let rules = ''
    for (const [block, group] of groups) {
      let gap = 0
      for (const item of group) {
        const rect = item.button.getBoundingClientRect()
        const tail = Array.from(item.range.getClientRects()).at(-1)
        const x = tail ? tail.right - left + 7 : 0
        item.inline = group.length === 1 && item.atEnd && tail && x >= padding &&
          parseFloat(getComputedStyle(block).lineHeight) >= rect.height &&
          x + rect.width <= width - padding && rect.height <= Math.max(26, tail.height)
        item.x = item.inline ? x : padding
        item.offset = gap + 2
        if (!item.inline) gap += Math.ceil(rect.height) + 6
      }
      if (gap) rules += selector(block) + '{margin-bottom:' + gap + 'px!important}\n'
    }
    sheet.replaceSync(rules)
    // Force layout before reading scrollTop; reserved gaps can move the scroll anchor.
    const top = root.getBoundingClientRect().top - root.scrollTop
    for (const [block, group] of groups) {
      const bottom = block.getBoundingClientRect().bottom - top
      for (const item of group) {
        const tail = item.inline && Array.from(item.range.getClientRects()).at(-1)
        const y = tail ? tail.top - top + (tail.height - item.button.offsetHeight) / 2 : bottom + item.offset
        item.button.style.left = item.x + 'px'
        item.button.style.top = y + 'px'
      }
    }
    scroll()
  }
  function schedule() {
    if (!frame && entries.length) frame = requestAnimationFrame(layout)
  }
  root.addEventListener('scroll', scroll, {passive: true})
  new ResizeObserver(schedule).observe(root)
  window.addEventListener('resize', schedule)
  document.fonts.addEventListener('loadingdone', schedule)

  function update(notes, body, label, title) {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    entries = []
    layer.replaceChildren()
    const highlight = new Highlight()
    CSS.highlights.set('jianmo-note', highlight)
    notes.forEach((note, index) => {
      const {start, quote} = note
      if (!Number.isInteger(start) || start < 0 || !quote || !body.startsWith(quote, start)) return
      const end = start + quote.length
      const range = document.createRange()
      for (const [pos, method] of [[start, 'setStart'], [end, 'setEnd']]) {
        const [leaf, offset] = q.getLeaf(pos)
        if (!leaf || !root.contains(leaf.domNode)) return
        range[method](...leaf.position(offset, true))
      }
      const [line] = q.getLine(end)
      if (!line || !root.contains(line.domNode)) return
      highlight.add(range)
      const button = document.createElement('button')
      button.type = 'button'
      button.title = title
      button.textContent = label.replace('{n}', index + 1) + note.note
      button.onclick = () => edit(note)
      layer.append(button)
      entries.push({block: line.domNode, range, button, atEnd: end === body.length || body[end] === '\n'})
    })
    if (!entries.length) sheet.replaceSync('')
    else schedule()
  }
  return {update, schedule}
}
