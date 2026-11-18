/** 与后端 PayStatus / 车辆分类枚举一致 */
const CATEGORY_LABELS = {
  2: '白名单',
  3: '限免车',
  4: '免费车',
  5: '长租',
  6: '测试车'
}

/**
 * 根据 payStatus（及兼容 category）解析车辆分类展示名
 * @param {object} record
 * @returns {string}
 */
export function getVehicleCategoryLabel(record) {
  if (!record) return '—'
  const code = resolveCategoryCode(record)
  if (code != null && CATEGORY_LABELS[code]) {
    return CATEGORY_LABELS[code]
  }
  if (code === 0 || code === 1) {
    return '临停车'
  }
  const name = record.categoryName || record.vehicleCategoryName
  if (name) return name
  return '临停车'
}

function resolveCategoryCode(record) {
  const ps = record.payStatus
  if (ps != null && ps !== '') {
    const n = Number(ps)
    if (!Number.isNaN(n)) {
      if (CATEGORY_LABELS[n] || n === 0 || n === 1) return n
    }
  }
  const cat =
    record.category != null
      ? record.category
      : record.vehicleCategory != null
        ? record.vehicleCategory
        : null
  if (cat != null && cat !== '') {
    const n = Number(cat)
    if (!Number.isNaN(n)) return n
  }
  return null
}
