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
    })
  })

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