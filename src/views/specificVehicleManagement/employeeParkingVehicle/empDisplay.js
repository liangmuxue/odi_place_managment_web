import { parseTime } from '@/utils'
import { getNickName, getUserName } from '@/utils/auth'
import { userList } from '@/api/systemset'

/** 车牌颜色 plateColor */
export const PLATE_COLOR_OPTIONS = [
  { value: 0, label: '黑色' },
  { value: 1, label: '白色' },
  { value: 4, label: '蓝色' },
  { value: 5, label: '黄色' },
  { value: 8, label: '绿色' },
  { value: 99, label: '其他' }
]

export function plateColorName(val) {
  if (val == null || val === '') return '-'
  const n = Number(val)
  const item = PLATE_COLOR_OPTIONS.find(o => o.value === n)
  return item ? item.label : '-'
}

/** 员工优惠车：时长展示（一位小数） */
export function formatEmpHours(val) {
  const n = Number(val)
  if (val == null || val === '' || Number.isNaN(n)) return '0.0'
  return n.toFixed(1)
}

let nickMapPromise = null

/** 用户账号 userName → 姓名 nickName */
export function loadUserNickMap() {
  if (nickMapPromise) return nickMapPromise
  const map = {}
  const pageSize = 500
  const fetchPage = pageNum =>
    userList({ pageNum, pageSize }).then(res => ({
      rows: res.rows || [],
      total: Number(res.total) || 0
    }))
  const loadAll = pageNum =>
    fetchPage(pageNum).then(({ rows, total }) => {
      rows.forEach(u => {
        const userName = u && u.userName != null ? String(u.userName).trim() : ''
        const nickName = u && u.nickName != null ? String(u.nickName).trim() : ''
        if (userName && nickName) map[userName] = nickName
      })
      if (rows.length >= pageSize && pageNum * pageSize < total) {
        return loadAll(pageNum + 1)
      }
    })
  nickMapPromise = loadAll(1)
    .then(() => ({ ...map }))
    .catch(() => {
      nickMapPromise = null
      return {}
    })
  return nickMapPromise
}

/** 账号 → 姓名（nickName），找不到则回退账号 */
export function resolveAccountName(account, userNameToNick) {
  if (account == null || String(account).trim() === '') return '-'
  const name = String(account).trim()
  const map = userNameToNick || {}
  if (map[name]) return map[name]
  const lower = name.toLowerCase()
  const keys = Object.keys(map)
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].toLowerCase() === lower) return map[keys[i]]
  }
  const loginUser = getUserName()
  const loginNick = getNickName()
  if (loginUser && loginNick && String(loginUser).trim() === name) {
    return String(loginNick).trim()
  }
  return name
}

/** 创建人：createdBy 账号 → 用户姓名 */
export function pickCreatorName(row, userNameToNick) {
  if (!row) return '-'
  return resolveAccountName(row.createdBy, userNameToNick)
}

/** 操作日志：operatedAt → yyyy-MM-dd HH:mm:ss */
export function formatOperatedAt(operatedAt) {
  if (operatedAt == null || operatedAt === '') return '-'
  if (typeof operatedAt === 'string') {
    let s = operatedAt.trim()
    if (/^\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2}$/.test(s)) return s
    if (s.includes('T')) {
      s = s.replace('T', ' ').replace(/\.\d{1,9}/, '').replace(/([+-]\d{2}:?\d{2}|Z)$/i, '')
      if (/^\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2}$/.test(s)) return s
    }
  }
  const formatted = parseTime(operatedAt, '{y}-{m}-{d} {h}:{i}:{s}')
  if (formatted && !/NaN/.test(formatted)) return formatted
  return String(operatedAt)
}

/** 操作日志：操作类型 operation */
export function pickLogOperation(row) {
  if (!row || row.operation == null || String(row.operation).trim() === '') return '-'
  return String(row.operation).trim()
}

/**
 * 操作日志：operator 账号 → 用户姓名（nickName）
 * @param {object} row 日志行，含 operator
 * @param {Record<string, string>} userNameToNick userName → nickName
 */
export function resolveLogOperatorName(row, userNameToNick) {
  if (!row) return '-'
  return resolveAccountName(row.operator, userNameToNick)
}

export function formatLogBadgeCount(total) {
  const n = Number(total)
  if (!total || Number.isNaN(n) || n <= 0) return ''
  if (n > 99) return '99+'
  return String(n)
}

