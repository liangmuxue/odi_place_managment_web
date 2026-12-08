/**
 * 登录链路调试：控制台执行 localStorage.setItem('DEBUG_LOGIN', '1') 后刷新，再点登录会在断点处暂停。
 * 关闭：localStorage.removeItem('DEBUG_LOGIN')
 */
export function loginDebug(step, payload) {
  // eslint-disable-next-line no-undef
  if (process.env.NODE_ENV !== 'development') return
  const on = localStorage.getItem('DEBUG_LOGIN') === '1'
  const line = payload !== undefined ? [step, payload] : [step]
  console.log('[LOGIN]', ...line)
  if (on) {
    // eslint-disable-next-line no-debugger
    debugger
  }
}