const page = await figma.getNodeByIdAsync('3646:1186');
await figma.setCurrentPageAsync(page);
if (page.children.some(n => n.name === 'combobox' || n.name === 'Combobox / Overview')) throw Error('Already built: read the existing result before retrying');
const variables = await figma.variables.getLocalVariablesAsync();
const byName = name => { const v = variables.find(v => v.name === name); if (!v) throw Error(name); return v; };
const token = name => $fig.getVar(byName(name).id);
const paint = name => [{ type: 'SOLID', color: token(name) }];
const spacing = { pad: $fig.getVar('VariableID:266:10856'), gap: $fig.getVar('VariableID:266:10847'), compact: $fig.getVar('VariableID:266:10855'), near: $fig.getVar('VariableID:266:10845'), group: $fig.getVar('VariableID:266:11287') };
const radius = $fig.getVar('VariableID:261:9866');
const font = { family: 'Inter', style: 'Regular' };
await figma.loadFontAsync(font);
const textStyle = $fig.getStyle('S:32dcb56488f344a7405a8e3beab183147c92b9fd,');
const focusSource = await figma.getNodeByIdAsync('3392:29931');
const focusEffects = focusSource.children.find(n => n.name === 'Input').effects.map(e => figma.variables.setBoundVariableForEffect(e, 'color', byName('inputPassword/focus/ring')));
const focus = $fig.effectStyle({ name: 'combobox/focus', effects: focusEffects });
const popupSource = await figma.getNodeByIdAsync('3249:7899');
const popupPaint = popupSource.strokes[0].boundVariables.color.id;
const empty = $fig.component({ name: '_comboboxEmpty', x: 1600, y: 1200, width: 320, layoutMode: 'VERTICAL', primaryAxisSizingMode: 'AUTO', counterAxisSizingMode: 'FIXED', paddingTop: spacing.pad, paddingBottom: spacing.pad, paddingLeft: spacing.pad, paddingRight: spacing.pad, cornerRadius: radius, fills: paint('dropdownList/background'), strokes: [{ type: 'SOLID', color: $fig.getVar(popupPaint) }], strokeWeight: 1, strokeAlign: 'INSIDE', effects: $fig.getStyle(popupSource.effectStyleId) }, [
  $fig.text({ name: 'Empty message', characters: 'Ничего не найдено', fontName: font, textStyle, fills: paint('text/secondary'), layoutSizingHorizontal: 'FILL' }).textProp('Message'),
]);
const states = ['enabled', 'hover', 'focus', 'value', 'open', 'empty', 'invalid', 'disabled'];
const planned = states.map(state => {
  const disabled = state === 'disabled', opened = state === 'open' || state === 'empty', focused = state === 'focus' || opened;
  const border = disabled ? 'disabled' : state === 'invalid' ? 'error' : focused ? 'focus' : state === 'hover' ? 'hover' : 'enabled';
  const filled = state === 'value' || opened;
  const txt = $fig.text({ name: 'Field text', characters: state === 'value' ? 'Москва' : opened ? 'Мос' : 'Найдите и выберите', fontName: font, textStyle, fills: paint('combobox/' + (filled ? 'textValue/enabled' : 'textPlaceholder/' + (disabled ? 'disabled' : 'enabled'))), layoutSizingHorizontal: 'FILL', textAutoResize: 'HEIGHT', textTruncation: 'ENDING', maxLines: 1 }).textProp(state === 'value' ? 'Value' : opened ? 'Query' : 'Placeholder');
  const caret = $fig.instance(opened ? '613:24512' : '613:24446', { name: 'Caret', width: 24, height: 24 });
  const children = [txt, caret];
  if (state === 'value') children.push($fig.instance('202:297', { name: 'Clear', width: 24, height: 24 }).booleanProp('Clearable'));
  if (opened) children.push($fig.instance(state === 'open' ? '3249:7899' : empty, { name: state === 'open' ? 'Results' : 'Empty results', width: 320, x: 0, y: 64, layoutPositioning: 'ABSOLUTE', constraints: { horizontal: 'STRETCH', vertical: 'MIN' } }));
  const body = $fig.autoLayout({ name: 'Input', layoutMode: 'HORIZONTAL', layoutSizingHorizontal: 'FILL', height: 56, primaryAxisSizingMode: 'FIXED', counterAxisSizingMode: 'FIXED', counterAxisAlignItems: 'CENTER', itemSpacing: spacing.gap, paddingTop: spacing.pad, paddingRight: spacing.pad, paddingBottom: spacing.pad, paddingLeft: spacing.pad, cornerRadius: radius, fills: paint('combobox/background/' + (disabled ? 'disabled' : 'enabled')), strokes: paint('combobox/border/' + border), strokeWeight: focused || state === 'invalid' ? 2 : 1, strokeAlign: 'INSIDE', strokesIncludedInLayout: false, clipsContent: false, effects: focused ? focus : [] }, children);
  return $fig.component({ name: ':state=' + state, width: 320, layoutMode: 'VERTICAL', primaryAxisSizingMode: 'AUTO', counterAxisSizingMode: 'FIXED', itemSpacing: spacing.compact, itemReverseZIndex: true, clipsContent: false, fills: [] }, [
    $fig.instance('533:34637', { name: 'inputLabel', layoutSizingHorizontal: 'FILL', props: { ':state': disabled ? 'disabled' : 'default', '✏️labelTextContent': 'Город', required: false } }).booleanProp('Show label'),
    body,
    $fig.instance('3338:23389', { name: 'inlineMessage', layoutSizingHorizontal: 'FILL', props: { status: state === 'invalid' ? 'error' : 'default', '✏️VALinlineMessageText': state === 'invalid' ? 'Выберите город из списка' : 'Начните вводить название' } }).booleanProp('Show message'),
  ]);
});
const set = $fig.variants({ name: 'combobox', x: 1600, y: 0 }, planned);
await $fig.done();
const cs = set.node;
cs.description = 'Одновыборный Combobox с поиском. Placeholder, Query, Value; Show label, Show message, Clearable. Label и InlineMessage экспонированы. Figma: состояния и переходы кликом; ввод и фильтрация описаны контрактом. Источник: component-specs/combobox/spec.md, согласован 27.11.2026.';
empty.node.description = 'Пустая выдача Combobox. Не выбираемый пункт; существующие токены popup и текстовый стиль системы.';
// Grid adapted from createComponentWithVariants.js: measure variants, include absolute popup overflow, then place.
const gridGap = 32, gridPadding = 40, cols = 2;
const cellW = Math.max(...cs.children.map(n => n.width));
const cellH = Math.max(...cs.children.map(n => Math.max(n.height, ...n.findAll(x => /^(Results|Empty results)$/.test(x.name)).map(x => x.absoluteBoundingBox.y + x.height - n.absoluteBoundingBox.y))));
cs.children.forEach((n, i) => $fig.get(n.id).set({ x: gridPadding + i % cols * (cellW + gridGap), y: gridPadding + Math.floor(i / cols) * (cellH + gridGap) }));
$fig.get(cs.id).set({ width: cols * cellW + gridGap + gridPadding * 2, height: 4 * cellH + 3 * gridGap + gridPadding * 2 });
const cities = ['Москва', 'Московский', 'Мосальск', 'Мостовской'];
for (const variant of cs.children) {
  const state = variant.variantProperties[':state'];
  const body = variant.children.find(n => n.name === 'Input');
  const field = body.children.find(n => n.type === 'TEXT');
  const sourceText = (await figma.getNodeByIdAsync('125:16595')).boundVariables;
  for (const key of ['fontFamily', 'fontStyle', 'fontSize', 'lineHeight']) {
    const binding = sourceText[key];
    const alias = Array.isArray(binding) ? binding[0] : binding;
    if (alias) field.setBoundVariable(key, await figma.variables.getVariableByIdAsync(alias.id));
  }
  for (const child of variant.children.filter(n => n.type === 'INSTANCE')) child.isExposedInstance = true;
  for (const icon of body.children.filter(n => n.type === 'INSTANCE' && /^(Caret|Clear)$/.test(n.name))) {
    for (const vec of icon.findAllWithCriteria({ types: ['VECTOR'] })) {
      const v = byName('combobox/icon/' + (state === 'disabled' ? 'disabled' : 'enabled'));
      $fig.get(vec.id).set({ fills: vec.fills.map(p => p.type === 'SOLID' ? figma.variables.setBoundVariableForPaint(p, 'color', v) : p) });
    }
  }
  const results = body.children.find(n => n.name === 'Results');
  if (results) results.children.forEach((row, i) => $fig.get(row.id).set({ props: { label: cities[i], description: false, iconBefore: false, ':state': i === 0 ? 'hover' : 'enabled', isDisabled: 'false' } }));
}
await $fig.done();
function docText(name, characters, style = 'text/small/regular', color = 'text/secondary') {
  return $fig.text({ name, characters, fontName: font, textStyle: $fig.getStyle(style), fills: paint(color) });
}
const captions = { enabled: '01 · Enabled', hover: '02 · Hover', focus: '03 · Focus', value: '04 · Value', open: '05 · Open / results', empty: '06 · Empty results', invalid: '07 · Invalid', disabled: '08 · Disabled' };
function specimen(state) {
  return $fig.autoLayout({ name: 'Specimen / ' + state, width: 320, height: state === 'open' || state === 'empty' ? 232 : 152, layoutMode: 'VERTICAL', itemSpacing: spacing.gap, primaryAxisSizingMode: 'FIXED', counterAxisSizingMode: 'FIXED', clipsContent: false, fills: [] }, [docText('State', captions[state]), $fig.instance(cs.id, { name: 'combobox / ' + state, width: 320, props: { ':state': state } })]);
}
const panels = ['light theme', 'dark theme'].map(mode => $fig.autoLayout({ name: mode === 'light theme' ? 'Light theme' : 'Dark theme', width: 688, layoutMode: 'VERTICAL', paddingTop: spacing.pad, paddingRight: spacing.pad, paddingBottom: spacing.pad, paddingLeft: spacing.pad, itemSpacing: spacing.group, cornerRadius: radius, fills: paint('background/body/calm') }, [
  docText('Theme', mode === 'light theme' ? 'Светлая тема' : 'Тёмная тема', 'heading/h5', 'text/base'),
  $fig.autoLayout({ name: 'States', layoutMode: 'HORIZONTAL', itemSpacing: spacing.pad, fills: [] }, [
    $fig.autoLayout({ name: 'Column 1', layoutMode: 'VERTICAL', itemSpacing: spacing.pad, width: 320, fills: [] }, ['enabled', 'focus', 'open', 'invalid'].map(specimen)),
    $fig.autoLayout({ name: 'Column 2', layoutMode: 'VERTICAL', itemSpacing: spacing.pad, width: 320, fills: [] }, ['hover', 'value', 'empty', 'disabled'].map(specimen)),
  ]),
]));
const overview = $fig.autoLayout({ name: 'Combobox / Overview', x: 0, y: 0, width: 1448, layoutMode: 'VERTICAL', paddingTop: spacing.group, paddingRight: spacing.group, paddingBottom: spacing.group, paddingLeft: spacing.group, itemSpacing: spacing.group, fills: paint('background/global/calm') }, [
  $fig.autoLayout({ name: 'Header', layoutMode: 'VERTICAL', itemSpacing: spacing.gap, fills: [] }, [docText('Library', 'AI-PDP-DS  /  FORM COMPONENTS', 'text/extraSmall/medium'), docText('Title', 'Combobox', 'heading/h3', 'text/base'), docText('Description', 'Поиск и выбор одного значения · 8 состояний · Light / Dark', 'text/base/regular'), docText('Prototype guide', 'Прототип: нажмите на поле → выберите «Москва» → очистите значение. Ввод и фильтрация представлены состояниями.', 'text/small/regular')]),
  $fig.autoLayout({ name: 'Themes', layoutMode: 'HORIZONTAL', itemSpacing: spacing.group, fills: [] }, panels),
]);
await $fig.done();
const colorCollection = await figma.variables.getVariableCollectionByIdAsync('VariableCollectionId:120:16484');
panels.forEach((p, i) => p.node.setExplicitVariableModeForCollection(colorCollection, i === 0 ? '120:1' : '120:3'));
overview.node.setExplicitVariableModeForCollection(colorCollection, '120:1');
const variants = Object.fromEntries(cs.children.map(v => [v.variantProperties[':state'], v]));
const change = id => [{ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: id, navigation: 'CHANGE_TO', transition: null, preserveScrollPosition: false }] }];
for (const state of ['enabled', 'hover', 'focus', 'invalid']) await variants[state].children.find(n => n.name === 'Input').setReactionsAsync(change(variants.open.id));
const results = variants.open.findOne(n => n.name === 'Results');
await results.children[0].setReactionsAsync(change(variants.value.id));
await variants.open.findOne(n => n.name === 'Caret').setReactionsAsync(change(variants.enabled.id));
await variants.empty.findOne(n => n.name === 'Caret').setReactionsAsync(change(variants.enabled.id));
await variants.value.findOne(n => n.name === 'Clear').setReactionsAsync(change(variants.enabled.id));
await variants.value.findOne(n => n.name === 'Caret').setReactionsAsync(change(variants.open.id));
figma.viewport.scrollAndZoomIntoView([overview.node]);
return { pageId: page.id, componentSetId: cs.id, variants: Object.fromEntries(Object.entries(variants).map(([s, n]) => [s, { id: n.id, width: n.width, height: n.height }])), emptyId: empty.node.id, overviewId: overview.node.id, themeIds: panels.map(p => p.node.id), focusStyleId: focus.id, properties: cs.componentPropertyDefinitions, overview: { width: overview.node.width, height: overview.node.height }, descendants: overview.node.findAll(() => true).length, createdIds: page.findAll(() => true).map(n => n.id) };
