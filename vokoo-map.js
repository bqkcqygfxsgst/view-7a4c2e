(() => {
  'use strict'
  const $ = id => document.getElementById(id)
  const site = '官网页面', feature = '页内功能', model = '模型交付', entry = '入口'
  const groups = [
    ['生图模型页', [
      ['Seedream 5.0', model, '从右侧案例挑选画面，把对应提示词带入左侧输入框，再按自己的需求改写。', '查看商品图、信息图与风格参考|对比 Lite 和 Pro 版本|浏览核心功能、应用场景、教程与更多模型', 'seedream', 'design'],
      ['Seedream 4.5', model, '以海报和品牌概念图为例，把构图、光线和材质拆成可以单独修改的描述。', '选择案例并修改提示词|切换核心功能示例|按照教程调整画面描述', '', 'design'],
      ['GPT Image 2', model, '从海报和包装图开始，观察文字内容、排版位置和参考图如何写进提示词。', '从案例填入提示词|浏览作品与核心功能|查看应用场景、教程与更多模型', '', 'design'],
      ['GPT Image 2.5 Flare', model, '先明确参考图要保留的元素，再描述要改动的局部。', '选取示例并编辑提示词|浏览核心功能和应用场景|查看教程与更多模型', '', 'design'],
      ['Nano Banana Pro', model, '用商品图和人像案例说明如何指定参考对象，再描述局部修改。', '选取案例并改写提示词|浏览作品、功能和应用场景|比较版本、查看教程与更多模型', '', 'design'],
      ['案例与提示词联动', '已上线', '5 个生图模型页共用这项交互。选中案例后，输入框显示对应提示词，用户可以继续修改。', '在右侧选择一张图|在左侧查看对应的英文提示词|修改光线、构图或材质', 'seedream', 'design']
    ]],
    ['视频模型页', [
      ['Seedance 2.0', model, '通过同一段动作观察不同版本的表现，再从教程进入生成器。', '浏览场景、作品与版本对比|查看相关动态和使用步骤|了解其他视频模型', 'versions', 'video'],
      ['Seedance 2.5', model, '用作品和提示词说明多份参考素材各自负责什么，再按镜头检查效果。', '浏览作品与创作灵感|查看核心功能、场景和工作流|阅读教程并比较版本'],
      ['Kling 3.0', model, '从样片里找出主体动作和镜头变化，查看对应的创作步骤。', '浏览案例与核心功能|查看场景和教程|比较模型版本、探索更多模型', 'kling'],
      ['Vidu Q3', model, '用角色与商品案例说明如何从参考图出发，描述动作和相邻镜头的衔接。', '查看核心功能|跟随图生视频教程|浏览其他模型'],
      ['Hailuo 2.3', model, '围绕角色动作、产品亮相和短场景，说明如何写清运动方向与镜头风格。', '切换核心功能示例|查看使用步骤|浏览其他视频模型'],
      ['分版本播放样片', '建议', '静帧很难表现动作差异。我建议给每个版本单独配置视频。项目页里的同步播放是复盘演示。', '原稿用图片呈现版本差异|建议为每个版本增加上传和播放入口|在复盘演示中对照同一时刻的动作', 'versions', 'video']
    ]],
    ['首页与发现', [
      ['官网首页', site, '从一句描述、一个工具或一张灵感卡片开始创作。', '输入创作想法，浏览视频和图片模型|切换图像与视频灵感，搜索作品|查看套餐、展开 FAQ 常见问题', 'home'],
      ['导航与语言切换', feature, '顶部导航按创作类型提供入口，手机端可以展开导航菜单。', '展开 AI Image 或 AI Video 菜单|查找 AI Agent、AI Avatar 和工具|切换语言，进入登录、注册或升级'],
      ['工具总览', site, '按素材类型找到合适的处理工具。', '切换全部、视频工具、图片工具|从卡片进入动作迁移或视频增强|查看图片放大和图片编辑', 'tools'],
      ['灵感模板库', site, '先浏览作品，再决定要不要使用对应模板。', '筛选全部、图片或视频|搜索作品，按时间浏览|查看模型标签，选择 Try Now 试用'],
      ['图像模板合集', site, '同一模型标签下聚合图片作品。不同地址指向同一主题时合并阅读。', '浏览 GPT Image 2、2.5 Flare 或 GG 3.0 Image 标签|查看 Seedream 4.5、5.0 Pro 和 Lite|当前标签没有作品时返回全部灵感'],
      ['视频模板合集', site, '按模型与版本浏览视频灵感，和介绍模型功能的长页分开。', '切换 Seedance 2.5、2.0、Fast 与 Mini|查看 Kling 3.0、2.6 和 O1|浏览 MiniMax H3、Vidu Q3 和 Hailuo 2.3', 'templates']
    ]],
    ['图片创作', [
      ['图片生成器', site, '用文字描述画面，或添加参考图。模型的不同直达入口共用生成器。', '切换文生图、图生图，上传参考图|输入提示词，设置生成数量与质量|调整比例、分辨率及输出尺寸，查看点数并生成', 'image'],
      ['生图模型选择', feature, '按生成方式筛选模型。选择器中的一个选项不一定有独立介绍页。', '查看 GPT Image 2 与 2.5 Flare|切换 Nano Banana、2 或 Pro|选择 Seedream 4.0、4.5 或 5.0 Lite、Pro'],
      ['图片编辑', site, '上传图片后选快捷操作，或直接描述要改哪里。', '更换背景、移除物体、扩图|放大、转海报或修复照片|使用提示词助手，设置比例和分辨率'],
      ['图片放大', site, '原图尺寸不足时，从目标分辨率出发选择放大方式。', '拖入、粘贴或上传图片|选择标准、专业或生成式模式|选择 2K 或 4K，查看点数后提交', 'upscale', 'seo'],
      ['画质增强', site, '图片尺寸合适但细节不清晰时，可从图片增强入口开始。', '上传 JPG、PNG 或 WEBP 图片|展开设置，选择版本和分辨率|查看点数明细和增强按钮', '', 'seo']
    ]],
    ['视频与人物', [
      ['视频生成器', site, '使用文字或参考画面描述动作，再指定成片的比例、时长与声音。', '切换文生视频和图生视频|上传并交换首尾帧，或选择全能参考、智能多帧|设置画幅、分辨率、时长和声音', 'video'],
      ['视频模型选择', feature, '模型菜单按生成方式筛选，版本变化会影响可用选项。', '选择 Seedance 2.5、2.0、Fast、Mini 或 MiniMax H3|查看 Kling 2.1、2.5、2.6、3.0、Omni、O1|浏览 Hailuo 02、2.3、Fast 和 Vidu Q2、Q3 的基础、Pro、Turbo 版本'],
      ['视频编辑', site, '以已有视频为起点，结合参考图和提示词说明要修改的内容。', '上传视频，添加参考图|调整画幅、分辨率与时长|设定运动强度、声音开关和原声保留', 'edit'],
      ['视频增强', site, '按素材类型选择增强方案，再决定清晰度与帧率。', '上传视频并选标准或专业版|切换通用、短视频、短剧、AIGC 或老片修复场景|选择高清或自然风格，调整分辨率和帧率', 'enhance'],
      ['动作迁移', site, '用一段动作视频和一张角色图描述谁来做什么动作。', '上传动作视频|添加角色图片并选择模型|核对素材和点数，查看生成入口'],
      ['照片说话', site, '用人像和台词或音频组成一段说话视频的输入。', '上传单人正面照，选择模型|切换脚本输入或上传音频|查看点数和生成入口', 'talk']
    ]],
    ['项目与作品', [
      ['AI Agent', site, '从创作意图或推荐项目出发，进入画布继续创作。', '输入想法，选择自动模式或模型|选商品展示、广告、短片、人像、修图或口播场景|翻看精选项目，进入画布或我的项目', 'agent'],
      ['无限画布', site, '从画布首页开始一个项目，也可以先看看展示作品。', '查看暂无项目时的引导|选择开始创作|浏览展示影片'],
      ['画布项目列表', site, '集中查看画布项目入口。公开界面展示了新建项目卡片。', '查看全部项目|选择 New Project 新建项目|返回画布首页', 'projects'],
      ['我的创作与历史', feature, '在创作工具里切换模板和个人作品视图，手机端提供创作和历史两个标签。', '切换 Explore Templates 与 My Creations|按状态筛选，切换网格与列表|在移动端查看 Create 与 History', 'image']
    ]],
    ['套餐与账号', [
      ['定价与订阅', site, '从升级入口比较套餐，按自己的创作频率查看用量。', '在月付与年付间切换|对比 Starter、Creator、Pro 和 Studio|展开权益、查看常见问题和升级入口', 'pricing'],
      ['点数与生成量', feature, '在定价页查看不同模型和分辨率对应的点数消耗。', '切换图片和视频生成量对照|比较不同套餐的生成次数|选择 Buy Credits 查看加购档位'],
      ['登录', entry, '顶部导航提供登录入口。部分需要身份验证的页面会先跳转到这里。', '从 Log In 进入|更新日志和受限项目入口均会转到登录页'],
      ['注册与加入', entry, '官网提供免费注册按钮，也有独立的加入入口。', '从 Sign up for Free 开始注册|通过加入入口访问注册邀请'],
      ['验证邮箱', entry, '账户流程中有单独的邮箱验证地址。', '通过邮箱验证入口继续账号流程'],
      ['重置密码', entry, '忘记密码时使用独立的重置入口。', '进入密码重置页面'],
      ['更新日志', entry, '访客访问更新日志时会先看到登录页。', '打开更新日志入口|跳转至登录页'],
      ['隐私政策', site, '查询平台在哪些环节处理用户信息与创作内容。', '查看信息收集与使用范围|查阅用户内容和 AI 处理说明|查看数据保留与删除说明'],
      ['服务条款', site, '集中查阅账号、订阅、生成内容和使用规范。', '按目录查看账号与购买条款|查找续费、取消与点数说明|阅读生成内容、用户行为和知识产权章节']
    ]]
  ]
  const items = groups.flatMap(([group, list], i) => list.map(([name, type, text, steps, img, link], j) =>
    ({group, i, id: i+'-'+j, name, type, text, steps, img, link})))
  const phone = matchMedia('(max-width: 850px)')
  const branches = $('branches')
  let expanded = new Set([0]), selected = items[0], matches = items
  const sources = {seedream:'Seedream 5.0 设计稿',kling:'Kling 3.0 设计稿',versions:'版本对比设计稿',image:'移动端截图',templates:'Seedance 2.0 Mini 合集截图'}
  const links = {design:'试用提示词联动',video:'查看版本对比演示',seo:'查看搜索意图分析'}
  const num = n => String(n).padStart(2,'0')
  function detail() {
    const {group, i, name, type, text, steps, img, link} = selected
    const src = ['seedream','kling','versions'].includes(img) ? './assets/product/'+img+'-web.png' : './assets/vokoo-map/'+img+'.jpg'
    const caption = sources[img] || '官网截图'
    $('where').textContent = num(i+1)+'　/　'+group
    $('info').innerHTML = '<small>'+type+'</small><h2>'+name+'</h2><p>'+text+'</p>'+
      (img ? '<button class="preview" aria-label="放大'+caption+'"><img alt="'+name+' · '+caption+'" src="'+src+'"><span>'+caption+'　↗</span></button>' : '')+
      '<ol>'+steps.split('|').map(s => '<li>'+s+'</li>').join('')+'</ol>'+
      (link ? '<a href="./case-vokoo.html#'+link+'">'+links[link]+' ↗</a>' : '')
    $('prev').disabled = $('next').disabled = matches.length < 2
    if (img) $('info').querySelector('button').onclick = () => {
      $('caption').textContent = caption
      $('large').src = src
      $('large').alt = name+' · '+caption
      $('large').classList.remove('full')
      $('size').textContent = '原始尺寸'
      $('viewer').showModal()
      $('scroll').scrollTo(0, 0)
    }
    $('dock').scrollTop = $('sheet').scrollTop = 0
  }
  function render() {
    const keyword = $('find').value.toLowerCase().trim().replace(/\s+/g,'')
    const kind = $('filter').value
    matches = items.filter(n => (!kind || kind === n.type) &&
      [n.group,n.name,n.text,n.steps,n.type].join(' ').toLowerCase().replace(/\s+/g,'').includes(keyword))
    if (!matches.includes(selected)) selected = matches[0]
    $('result').textContent = matches.length+' 个节点'
    $('empty').hidden = !!matches.length
    document.querySelector('.tree').hidden = !matches.length
    $('detail').hidden = !matches.length
    branches.innerHTML = groups.map(([group], i) => {
      const nodes = matches.filter(n => n.i === i)
      if (!nodes.length) return ''
      const open = expanded.has(i)
      return '<div class="row"><button class="mod" data-i="'+i+'" aria-expanded="'+open+'"><small>'+num(i+1)+'</small>'+group+'<span>'+ (open ? '−' : '＋')+'</span></button>'+
        (open ? '<div class="leaves">'+nodes.map(n => '<div class="twig"><button class="leaf" data-id="'+n.id+'" aria-pressed="'+(selected === n)+'">'+n.name+'<small>'+n.type+'</small></button></div>').join('')+'</div>' : '')+'</div>'
    }).join('')
    if (selected) detail()
  }
  function reveal(showSheet = false) {
    const btn = branches.querySelector('[aria-pressed=true]')
    if (btn) {
      if (phone.matches && !showSheet) btn.scrollIntoView({block:'nearest'})
      else if (!phone.matches) {
        const box = $('map').getBoundingClientRect(), node = btn.getBoundingClientRect()
        if (node.top < box.top || node.bottom > box.bottom) $('map').scrollTop += node.top-box.top-box.height/2
      }
    }
    if (phone.matches && showSheet && !$('sheet').open) $('sheet').showModal()
  }
  branches.onclick = e => {
    const btn = e.target.closest('button')
    if (!btn) return
    if (btn.classList.contains('mod')) {
      const i = Number(btn.dataset.i)
      if (expanded.has(i)) expanded.delete(i)
      else {
        expanded.add(i)
        selected = matches.find(n => n.i === i)
      }
      render()
      const replacement = branches.querySelector('[data-i="'+i+'"]')
      replacement.focus({preventScroll:true})
      replacement.scrollIntoView({block:'nearest'})
    } else {
      selected = matches.find(n => n.id === btn.dataset.id)
      branches.querySelectorAll('.leaf').forEach(b => b.setAttribute('aria-pressed', b === btn))
      detail()
      reveal(true)
    }
  }
  function move(offset) {
    selected = matches[(matches.indexOf(selected)+matches.length+offset)%matches.length]
    expanded.add(selected.i)
    render()
    reveal()
  }
  $('prev').onclick = () => move(-1)
  $('next').onclick = () => move(1)
  $('dismiss').onclick = () => $('sheet').close()
  $('sheet').onclose = () => {
    if (phone.matches) branches.querySelector('[aria-pressed=true]')?.focus()
  }
  $('closeView').onclick = () => $('viewer').close()
  $('size').onclick = () => {
    $('size').textContent = $('large').classList.toggle('full') ? '适应宽度' : '原始尺寸'
  }
  function expand(all) {
    expanded = new Set(all ? groups.keys() : [])
    render()
    $('map').scrollTop = 0
  }
  $('openAll').onclick = () => expand(true)
  $('closeAll').onclick = () => expand(false)
  $('find').oninput = $('filter').onchange = () => {
    selected = null
    expand(true)
  }
  $('reset').onclick = $('clear').onclick = () => {
    $('find').value = $('filter').value = ''
    selected = items[0]
    expanded = new Set([0])
    render()
    $('map').scrollTop = 0
  }
  function layout() {
    if (!phone.matches && $('sheet').open) $('sheet').close()
    $(phone.matches ? 'sheet' : 'dock').append($('detail'))
  }
  phone.addEventListener('change',layout)
  layout()
  render()
})()
