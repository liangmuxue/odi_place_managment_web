import router from './router'
import store from './store'
import {
  Message
} from 'element-ui'
import NProgress from 'nprogress' // progress bar
import 'nprogress/nprogress.css' // progress bar style
import { getToken } from '@/utils/auth' // get token from cookie
import getPageTitle from '@/utils/get-page-title'

NProgress.configure({
  showSpinner: false
}) // NProgress Configuration

const whiteList = ['/login', '/auth-redirect'] // no redirect whitelist

const normalizePath = path => {
  const p = (path || '').split('?')[0].replace(/\/+$/, '')
  return p || '/'
}

const normalizeResCode = code => {
  if (code == null || code === '') return ''
  const c = String(code).trim()
  if (!c) return ''
  return c.startsWith('/') ? c : `/${c}`
}

const joinRoutePath = (parentPath, routePath) => {
  if (!routePath) return normalizePath(parentPath)
  if (routePath.startsWith('/')) return normalizePath(routePath)
  const base = (parentPath || '').replace(/\/+$/, '')
  return normalizePath(`${base}/${routePath}`)
}

/** 动态路由挂载后，目标 path 是否已在 accessRoutes 中注册 */
const collectRegisteredPaths = (routes, parentPath = '') => {
  const list = []
  if (!routes || !routes.length) return list
  routes.forEach(route => {
    const full = joinRoutePath(parentPath, route.path)
    if (full) list.push(full)
    if (route.redirect && typeof route.redirect === 'string') {
      list.push(normalizePath(route.redirect))
    }
    if (route.children && route.children.length) {
      list.push(...collectRegisteredPaths(route.children, full))
    }
  })
  return list
}

const isPathInAccessRoutes = (path, accessRoutes) => {
  const target = normalizePath(path)
  const paths = collectRegisteredPaths(accessRoutes)
  return paths.includes(target)
}

const findCanTo = (path, resourceList) => {
  const normalized = normalizePath(path)
  if (
    resourceList.some(
      item => normalizeResCode(item.resCode) === normalized
    )
  ) {
    return true
  }
  for (const item of resourceList) {
    if (item.parentId) {
      const parent = resourceList.find(p => p.resourceId === item.parentId)
      if (parent && parent.resCode && item.resEname) {
        const full = normalizePath(
          `${normalizeResCode(parent.resCode)}/${item.resEname}`
        )
        if (full === normalized) return true
      }
    }
  }
  const segments = normalized.split('/').filter(Boolean)
  if (!segments.length) return false
  // 从末段向父级匹配 resEname（如云岗亭 /cloudBooth/index 应对齐 resEname=cloudBooth 或 index）
  for (let i = segments.length - 1; i >= 0; i--) {
    const seg = segments[i]
    if (resourceList.some(item => item.resEname === seg)) {
      return true
    }
  }
  return false
};
const findFirstRoutePath = (menuList) => {
  for (const menu of menuList) {
    if (menu.resType == 3) {
      if (menu.parentId) {
        const name = menuList.find(item => item.resourceId === menu.parentId);
        const path = name.resCode + '/' + menu.resEname;
        if (path) return path;

      } else {

        const path = menu.resCode;
        if (path) return path;
      }
    }
  }
  return '/homePage'; // 默认兜底路径
};
//点击登录之后，在加载router之前触发
router.beforeEach(async (to, from, next) => {
  // start progress bar
  NProgress.start()

  // set page title
  document.title = getPageTitle(to.meta.title)

  // determine whether the user has logged in     获取cookie中存储的token
  const hasToken = getToken()
  if (hasToken) {
    if (to.path === '/login') {
      // if is logged in, redirect to the home page   如果path=/login，直接跳转入首页
      next({
        path: '/homePage'
      })
      NProgress.done()
    } else {
      // const accessRoutes = await store.dispatch('permission/generateRoutes', {})    //返回拥有权限的路由表并赋值给accessRoutes
      // // dynamically add accessible routes 挂载有权限的路由列表
      // router.addRoutes(accessRoutes)

      // determine whether the user has obtained his permission roles through getInfo     判断用户是否已通过getinfo获得其权限角色
      const hasRoles = store.getters.roles && store.getters.roles.length > 0
      if (hasRoles) {

        next()
      } else {
        try {
          //get user info
          //note: roles must be a object array! such as: ['admin'] or ,['developer','editor']
          //调用user中的getInfo方法中获取权限表，并将返回的data中的resourceList赋值给{resourceList}的resourceList属性
          const {
            resourceList
          } = await store.dispatch('user/getInfo')
          // let rolesReal = roles;                 将resourceList赋值给permission
          let permission = resourceList
          // generate accessible routes map based on roles         向store中的permission.js文件中的generateRoutes方法传值permission
          const accessRoutes = await store.dispatch('permission/generateRoutes', permission) //返回拥有权限的路由表并赋值给accessRoutes
          // dynamically add accessible routes 挂载有权限的路由列表
          router.addRoutes(accessRoutes)
          // hack method to ensure that addRoutes is complete
          // set the replace: true, so the navigation will not leave a history record
          const canTo =
            findCanTo(to.fullPath, resourceList) ||
            isPathInAccessRoutes(to.fullPath, accessRoutes)
          if (canTo) {
            next({
              ...to,
              replace: true
            })
          } else {
            // //获取第一个权限页面并跳转
            const firstPath = findFirstRoutePath(resourceList);
            next({
              path: firstPath,
              replace: true
            });
          }

        } catch (error) {
          // remove token and go to login page to re-login
          await store.dispatch('user/resetToken')
          Message.error(error || 'Has Error')
          next(`/login?redirect=/homePage`)
          NProgress.done()
        }
      }
    }
  } else {
    /* has no token*/

    if (whiteList.indexOf(to.path) !== -1) {
      // in the free login whitelist, go directly
      next()
    } else {
      // other pages that do not have permission to access are redirected to the login page.
      next(`/login?redirect=/homePage`)
      NProgress.done()
    }
  }
})

router.afterEach(() => {
  // finish progress bar
  NProgress.done()
})
