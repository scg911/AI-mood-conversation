import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores'
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/login', component: () => import('@/views/login/LoginIndex.vue') },
    {
      path: '/',
      component: () => import('@/views/layout/LayoutPage.vue'),
      redirect: '/chart',
      children: [
        {
          path: '/chart',
          component: () => import('@/views/chartAnalysis/ChartAnalysis.vue'),
          meta: { title: '数据分析', icon: 'PieChart' },
        },
        {
          path: '/article',
          component: () => import('@/views/articlemanner/ArticleManner.vue'),
          meta: { title: '知识文章', icon: 'ChatLineSquare' },
        },
        {
          path: '/record',
          component: () => import('@/views/askRecord/AskRecord.vue'),
          meta: { title: '咨询记录', icon: 'Message' },
        },
        {
          path: '/mood',
          component: () => import('@/views/moodLog/MoodLog.vue'),
          meta: { title: '情绪日志', icon: 'User' },
        },
      ],
    },
    {
      path: '/front',
      redirect: '/front/index',
      component: () => import('@/views/frontPage/FrontIndex.vue'),
      children: [
        {
          path: 'index',
          component: () => import('@/components/frontComponents/HomeIndex.vue'),
        },
        {
          path: 'consult',
          component: () => import('@/components/frontComponents/AiConsult.vue'),
        },
        {
          path: 'knowledge',
          component: () => import('@/components/frontComponents/KnowledgeHub.vue'),
        },
        {
          path: 'knowledge/article/:id',
          component: () => import('@/components/KnowledgeDetail.vue'),
        },
        {
          path: 'diary',
          component: () => import('@/components/frontComponents/MoodRecod.vue'),
        },
      ],
    },
  ],
})
// router.beforeEach((to) => {
//   const userStore = useUserStore()
//   // 检查是否需要登录
//   if (to.path !== '/login' && to.path !== '/front' && !userStore.token) {
//     // 后台用户信息
//     if (to.path.startsWith('/front')) {
//       // 如果没有用户信息，并且是从前台来的就返回前台
//       return '/front'
//     } else {
//       // 如果是后台没有用户信息就返回登录页
//       return '/login'
//     }
//   }
//   // 如果有用户信息
//   else {
//     // 登录成功后，判断信息的数据返回的是2就让用户跳转到后台
//     if (userStore.mannerMsg.userType === 2) {
//       if (to.path === '/login') {
//         return '/'
//       }
//       // 登录成功后，判断信息的数据返回的是1就让用户跳转回来登录之前的页面
//     } else if (userStore.mannerMsg.userType === 1) {
//       if (!to.path.startsWith('/front')) {
//         return '/front'
//       }
//     }
//   }
//   return true
// })
router.beforeEach((to) => {
  const userStore = useUserStore()

  // 1. 已登录用户访问登录页 -> 重定向
  if (userStore.token && to.path === '/login') {
    if (userStore.mannerMsg?.userType === 2) {
      return '/'
    } else {
      return '/front'
    }
  }

  // 2. 公开路径（未登录也可访问）
  const publicPaths = ['/login', '/front/index', '/front/knowledge']
  const isPublicPath = publicPaths.includes(to.path) || to.path === '/front'

  // 3. 未登录状态
  if (!userStore.token) {
    if (isPublicPath) {
      return true
    }
    return '/front'
  }

  // 4. 已登录状态
  if (userStore.mannerMsg?.userType === 2) {
    // 后台用户：不能去前台（除了首页和知识库）
    if (to.path === '/login') {
      return '/'
    }
    return true
  }

  if (userStore.mannerMsg?.userType === 1) {
    // 前台用户：只能在前台，不能去后台
    if (!to.path.startsWith('/front')) {
      return '/front'
    }
    return true
  }

  return true
})
export default router
