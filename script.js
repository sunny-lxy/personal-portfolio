document.addEventListener('DOMContentLoaded', function () {

  // =====================================================
  // 1. 主题切换
  //    逻辑：点击按钮切换 .dark-theme / .light-theme
  //    偏好保存到 localStorage，刷新页面时恢复
  // =====================================================

  const themeToggle = document.getElementById('theme-toggle')
  const themeIcon = themeToggle.querySelector('i')
  const htmlElement = document.documentElement

  // 检测系统偏好（默认深色）
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  let currentTheme = localStorage.getItem('theme') || (prefersDark ? 'dark' : 'light')

  // 应用主题
  function setTheme(theme) {
    if (theme === 'dark') {
      htmlElement.classList.remove('light-theme')
      htmlElement.classList.add('dark-theme')
      themeIcon.className = 'fas fa-moon'
    } else {
      htmlElement.classList.remove('dark-theme')
      htmlElement.classList.add('light-theme')
      themeIcon.className = 'fas fa-sun'
    }
    currentTheme = theme
    localStorage.setItem('theme', theme)
  }

  // 切换主题
  function toggleTheme() {
    setTheme(currentTheme === 'dark' ? 'light' : 'dark')
  }

  // 初始化主题
  setTheme(currentTheme)

  // 绑定点击事件
  themeToggle.addEventListener('click', toggleTheme)

  // =====================================================
  // 2. 导航栏滚动阴影
  //    滚动超过 50px 时添加 .scrolled 类
  // =====================================================

  const header = document.getElementById('header')
  const SCROLL_THRESHOLD = 50

  function handleScrollShadow() {
    if (window.scrollY > SCROLL_THRESHOLD) {
      header.classList.add('scrolled')
    } else {
      header.classList.remove('scrolled')
    }
  }

  // 监听滚动事件
  window.addEventListener('scroll', handleScrollShadow)

  // 初始化：确保页面加载时状态正确
  handleScrollShadow()

  // =====================================================
  // 3. 技能进度条动画
  //    使用 IntersectionObserver 监听进度条进入视口
  //    进入时宽度从 0% 过渡到目标值
  // =====================================================

  const progressBars = document.querySelectorAll('.skill-progress')

  const progressObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        // 如果进度条进入视口
        if (entry.isIntersecting) {
          const bar = entry.target
          const targetWidth = bar.getAttribute('data-width')
          if (targetWidth) {
            // 触发动画：设置宽度为目标值
            bar.style.width = targetWidth + '%'
          }
          // 停止观察该进度条（只触发一次）
          progressObserver.unobserve(bar)
        }
      })
    },
    { threshold: 0.3 } // 当 30% 的进度条可见时触发
  )

  // 开始观察所有进度条
  progressBars.forEach(function (bar) {
    progressObserver.observe(bar)
  })

  // =====================================================
  // 4. 作品筛选
  //    点击标签按钮，根据 data-category 显示/隐藏卡片
  // =====================================================

  const filterButtons = document.querySelectorAll('.filter-btn')
  const projectCards = document.querySelectorAll('.project-card')
  let currentSlide = 0

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      // 移除所有按钮的 active 状态
      filterButtons.forEach(function (b) {
        b.classList.remove('active')
      })
      // 为当前点击的按钮添加 active
      btn.classList.add('active')

      // 获取筛选值
      const filterValue = btn.getAttribute('data-filter')

      // 遍历所有项目卡片
      projectCards.forEach(function (card) {
        const category = card.getAttribute('data-category')
        if (filterValue === 'all' || category === filterValue) {
            card.style.display = 'block'
            card.classList.add('fade-in')
        } else {
            card.style.display = 'none'
            card.classList.remove('fade-in')
        }
        })

      // 筛选后重置轮播到第一页
      currentSlide = 0
      updateCarousel()
    })
  })

  // =====================================================
  // 4.5 作品轮播
  //    作品多时横向滑动，节省纵向空间
  // =====================================================

  const carouselViewport = document.querySelector('.carousel-viewport')
  const carouselPrev = document.querySelector('.carousel-prev')
  const carouselNext = document.querySelector('.carousel-next')
  const carouselDots = document.querySelector('.carousel-dots')

  function getItemsPerView() {
    const w = window.innerWidth
    if (w <= 768) return 1
    if (w <= 1024) return 2
    return 3
  }

  function getVisibleCards() {
    return Array.from(projectCards).filter(function (card) {
      return card.style.display !== 'none'
    })
  }

  function updateCarousel() {
    if (!carouselViewport) return
    const visible = getVisibleCards()
    const itemsPerView = getItemsPerView()
    const totalSlides = Math.ceil(visible.length / itemsPerView)
    currentSlide = Math.min(currentSlide, Math.max(0, totalSlides - 1))

    if (visible.length > 0) {
      carouselViewport.scrollTo({
        left: currentSlide * carouselViewport.clientWidth,
        behavior: 'instant'
      })
    }

    if (carouselDots) {
      carouselDots.innerHTML = ''
      for (let i = 0; i < totalSlides; i++) {
        const dot = document.createElement('button')
        dot.className = 'carousel-dot' + (i === currentSlide ? ' active' : '')
        dot.setAttribute('aria-label', '第' + (i + 1) + '页')
        dot.addEventListener('click', function () {
          currentSlide = i
          updateCarousel()
        })
        carouselDots.appendChild(dot)
      }
    }

    if (carouselPrev) carouselPrev.disabled = currentSlide === 0
    if (carouselNext) carouselNext.disabled = currentSlide >= totalSlides - 1
  }

  function nextSlide() {
    const visible = getVisibleCards()
    const total = Math.ceil(visible.length / getItemsPerView())
    if (currentSlide < total - 1) {
      currentSlide++
      updateCarousel()
    }
  }

  function prevSlide() {
    if (currentSlide > 0) {
      currentSlide--
      updateCarousel()
    }
  }

  if (carouselPrev) carouselPrev.addEventListener('click', prevSlide)
  if (carouselNext) carouselNext.addEventListener('click', nextSlide)

  window.addEventListener('resize', function () {
    clearTimeout(window.carouselResizeTimer)
    window.carouselResizeTimer = setTimeout(updateCarousel, 150)
  })

  // 初始化轮播
  updateCarousel()

  // =====================================================
  // 5. 底部年份动态更新
  //    自动获取当前年份，替换 #current-year 的内容
  // =====================================================

  const yearSpan = document.getElementById('current-year')
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear()
  }

  // =====================================================
  // 6. 导航链接点击后平滑滚动（兼容处理）
  //    浏览器已支持 scroll-behavior: smooth
  //    但部分旧浏览器需要 JS 补丁
  // =====================================================

  const navLinks = document.querySelectorAll('.nav-list a')
  navLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      // 获取目标锚点
      const targetId = link.getAttribute('href')
      // 只处理内部锚点（以 # 开头）
      if (targetId && targetId.startsWith('#')) {
        const targetElement = document.querySelector(targetId)
        if (targetElement) {
          e.preventDefault()
          targetElement.scrollIntoView({ behavior: 'smooth' })
        }
      }
    })
  })

  // =====================================================
  // 7. 小功能：页面加载完成后，如果 URL 有锚点，自动滚动到该位置
  //    这样从其他页面跳转过来时，直接定位到对应的 section
  // =====================================================

  if (window.location.hash) {
    const targetId = window.location.hash
    const targetElement = document.querySelector(targetId)
    if (targetElement) {
      // 延迟 100ms 等待页面渲染完成
      setTimeout(function () {
        targetElement.scrollIntoView({ behavior: 'smooth' })
      }, 100)
    }
  }

  console.log('✅ 作品集初始化完成！')
})

// =====================================================
// 9. 作品详情 Modal
//    点击作品卡片 → 填充并弹出详情（技术栈 / 功能 / 收获）
//    数据集中维护，方便后续修改
// =====================================================

// —— 作品数据（文案为建议草稿，请按真实经历核对修改）——
const PROJECTS = {
  bizcard: {
    title: '企业名片模板',
    category: '网页',
    image: 'images/project-card.jpg',
    link: 'https://sunny-lxy.github.io/business-card-template/',
    tech: ['HTML5', 'CSS3', 'Flexbox / Grid', '响应式设计', 'CSS 变量'],
    features: [
      '可定制的电子名片，支持一键切换深浅色主题',
      '完全响应式布局，手机 / 平板 / 桌面自适应',
      '一键复制联系方式，并提供打印优化样式',
      '结构清晰的组件化代码，方便二次替换内容'
    ],
    gains: [
      '掌握了「设计稿 → 代码」的精确还原流程',
      '熟练运用 Flexbox / Grid 等现代 CSS 布局',
      '建立起组件化、可复用代码的开发思维'
    ]
  },
  lights: {
    title: '圣诞灯串',
    category: '网页',
    image: 'images/project-lights.jpg',
    link: 'https://sunny-lxy.github.io/Christmas-Lights/',
    tech: ['HTML5', 'CSS3', 'CSS 动画', 'JavaScript', 'Canvas'],
    features: [
      '节日氛围的霓虹灯串动画，支持交互点亮',
      '纯 CSS 动画实现流畅的灯光闪烁与色彩渐变',
      '可调节灯串数量与配色，营造不同节日气氛',
      '轻量无依赖，直接打开即可运行'
    ],
    gains: [
      '深入理解 CSS 动画与过渡的性能要点',
      '学会用 JavaScript 控制动画状态与用户交互',
      '提升了「用代码还原视觉氛围」的审美能力'
    ]
  },
  bin2dec: {
    title: 'Bin2Dec 转换器',
    category: '工具',
    image: 'images/project-Converter.jpg',
    link: 'https://sunny-lxy.github.io/Bin2Dec-Converter/',
    tech: ['HTML5', 'CSS3', 'JavaScript (原生)', '正则校验'],
    features: [
      '二进制与十进制实时互转，输入即出结果',
      '输入合法性校验，自动拦截非法字符',
      '清晰的步骤展示，帮助理解转换原理',
      '无需后端，纯前端实现，即开即用'
    ],
    gains: [
      '巩固了 DOM 事件处理与表单交互逻辑',
      '实践了输入校验与边界情况处理',
      '体会到「把小工具做扎实」的工程严谨性'
    ]
  },
  todo: {
    title: 'To-Do List',
    category: '工具',
    image: 'images/project-todo.jpg',
    link: 'https://sunny-lxy.github.io/todo-list/',
    tech: ['HTML5', 'CSS3', 'JavaScript', 'localStorage'],
    features: [
      '任务的增删改查与完成状态切换',
      '本地持久化存储，刷新不丢失数据',
      '按「全部 / 进行中 / 已完成」筛选',
      '简洁的交互反馈，支持键盘快捷操作'
    ],
    gains: [
      '掌握了浏览器本地存储 localStorage 的使用',
      '理解了前端状态管理与 UI 同步的关系',
      '锻炼了从需求到完整功能闭环的实现能力'
    ]
  },
  mood: {
    title: '情绪花园',
    category: '小程序',
    image: 'images/project-portfolio.jpg',
    link: 'https://github.com/sunny-lxy/mood-garden',
    tech: ['微信小程序', 'WXML', 'WXSS', 'JavaScript', '小程序 API'],
    features: [
      '记录每日情绪，以「花园」可视化成长轨迹',
      '情绪打卡与温馨提醒，培养自我觉察习惯',
      '轻量社交分享，把情绪变成可种植的「花」',
      '完整的微信小程序开发、调试与上线流程'
    ],
    gains: [
      '走通了微信小程序从设计到上线的全流程',
      '学会了小程序组件通信与数据绑定',
      '提升了面向真实用户场景的产品思维'
    ]
  },
  workbench: {
    title: '个人工作台',
    category: '网页',
    image: 'images/project-workbench.jpg',
    link: 'https://sunny-lxy.github.io/my-workbench/',
    tech: ['HTML5', 'CSS3', 'JavaScript', 'Vue 3', '组件化'],
    features: [
      '聚合便签、时钟、快捷链接等个人效率工具',
      '模块化卡片布局，各功能独立又可组合',
      '本地存储记住用户偏好与内容',
      '响应式设计，桌面端体验最佳'
    ],
    gains: [
      '实践了 Vue 3 组件化开发与状态管理',
      '学会把多个小工具组织成统一的工作台',
      '加深了对「以用户效率为中心」的设计理解'
    ]
  },
  color: {
    title: '色彩工具',
    category: '工具',
    image: 'images/project-color.jpg',
    link: 'https://sunny-lxy.github.io/color-tools/',
    tech: ['HTML5', 'CSS3', 'JavaScript', 'HSL 色彩模型', '原生交互'],
    features: [
      '色相环模式：颜色沿色相环平滑旋转，可调速度、步长与配色',
      '莫兰迪模式：一键生成低饱和度柔和配色，点击复制色值',
      '渐变工具：生成莫兰迪色系线性渐变，并导出 CSS 代码',
      '纯前端实现，三套模式共享统一的交互与视觉语言'
    ],
    gains: [
      '深入理解了 HSL 色彩模型与色相环背后的数学关系',
      '锻炼了「多模式 + 一致体验」的小型产品设计能力',
      '巩固了原生 JS 控制动画与复制交互的工程实践'
    ]
  }
}

document.addEventListener('DOMContentLoaded', function () {
  const modal = document.getElementById('project-modal')
  if (!modal) return

  const modalClose = document.getElementById('modal-close')
  const modalTitle = document.getElementById('modal-title')
  const modalCategory = document.getElementById('modal-category')
  const modalImage = document.getElementById('modal-image')
  const modalTech = document.getElementById('modal-tech')
  const modalFeatures = document.getElementById('modal-features')
  const modalGains = document.getElementById('modal-gains')
  const modalLink = document.getElementById('modal-link')

  function openModal(key) {
    const p = PROJECTS[key]
    if (!p) return
    modalTitle.textContent = p.title
    modalCategory.textContent = p.category
    modalImage.src = p.image
    modalImage.alt = p.title
    modalTech.innerHTML = p.tech.map(function (t) {
      return '<span class="tag">' + t + '</span>'
    }).join('')
    modalFeatures.innerHTML = p.features.map(function (f) {
      return '<li>' + f + '</li>'
    }).join('')
    modalGains.innerHTML = p.gains.map(function (g) {
      return '<li>' + g + '</li>'
    }).join('')
    modalLink.href = p.link
    modal.classList.add('active')
    modal.setAttribute('aria-hidden', 'false')
    document.body.style.overflow = 'hidden'
  }

  function closeModal() {
    modal.classList.remove('active')
    modal.setAttribute('aria-hidden', 'true')
    document.body.style.overflow = ''
  }

  // 卡片点击 / 键盘打开
  document.querySelectorAll('.project-card').forEach(function (card) {
    const key = card.getAttribute('data-project')
    card.addEventListener('click', function () { openModal(key) })
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        openModal(key)
      }
    })
  })

  // 关闭：按钮 / 遮罩 / Esc
  modalClose.addEventListener('click', closeModal)
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal()
  })
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('active')) closeModal()
  })
})
// =====================================================
// 8. 打字机效果（完整句子）
// =====================================================
document.addEventListener('DOMContentLoaded', function () {
  const titleElement = document.getElementById('hero-title')
  if (!titleElement) return

  // 完整句子，用 {{highlight}} 标记高亮部分
  const fullText = '你好，我是 {{highlight}}Sunny{{/highlight}}'
  const words = ['Sunny', '开发者', '创造者']
  
  let wordIndex = 0
  let charIndex = 0
  let isDeleting = false
  let isWaiting = false

  // 构建显示文本：将 {{highlight}} 替换为带高亮标签的 HTML
  function buildHTML(word) {
    return `你好，我是 <span class="highlight">${word}</span>`
  }

  function typeEffect() {
    const currentWord = words[wordIndex]

    if (isDeleting) {
      // 删除模式：从后往前删
      charIndex--
      if (charIndex < 0) {
        charIndex = 0
        isDeleting = false
        wordIndex = (wordIndex + 1) % words.length
        setTimeout(typeEffect, 400)
        return
      }
      const partialWord = currentWord.substring(0, charIndex)
      titleElement.innerHTML = buildHTML(partialWord)
      setTimeout(typeEffect, 40)
    } else {
      // 打字模式
      charIndex++
      const partialWord = currentWord.substring(0, charIndex)
      titleElement.innerHTML = buildHTML(partialWord)

      if (charIndex < currentWord.length) {
        // 继续打字
        setTimeout(typeEffect, 100)
      } else {
        // 打字完成，等待 2 秒后开始删除
        setTimeout(() => {
          isDeleting = true
          setTimeout(typeEffect, 40)
        }, 2000)
      }
    }
  }

  // 延迟 500ms 开始
  setTimeout(typeEffect, 500)
})