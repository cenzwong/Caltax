-- All current chapter sources live one directory below the book root.
local function figure(name, alt, demo)
  assert(name:match('^[a-z0-9-]+$'), "Invalid Caltax figure name")
  local html = quarto.doc.is_format("html")
  local prefix = html and "../assets/" or "assets/"
  local src = prefix .. "generated/" .. name .. ".svg"
  if demo and html then
    local option = name == 'square' and ' canonical' or ''
    local desc = alt:gsub('&','&amp;'):gsub('"','&quot;'):gsub('<','&lt;')
    return pandoc.RawInline('html', '<caltax-demo kind="'..name..'"'..option..'><img src="'..src..'" alt="'..desc..'"></caltax-demo><script type="module" src="'..prefix..'caltax-components.mjs"></script>')
  end
  return pandoc.Image(alt,src)
end

local function custom(args)
  local values = args:map(pandoc.utils.stringify)
  local script = quarto.project.directory .. "/../scripts/generate-figures.mjs"
  local name = pandoc.pipe('node', {script, table.unpack(values)}, '')
  return figure(name, "Caltax "..table.concat(values," times "),false)
end

return {
  ['caltax-demo'] = function(args)
    return figure(pandoc.utils.stringify(args[1]),pandoc.utils.stringify(args[2]),true)
  end,
  ['caltax'] = custom,
  ['caltax-product'] = custom
}
