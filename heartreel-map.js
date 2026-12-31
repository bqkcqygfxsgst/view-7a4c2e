(() => {
  "use strict";
  // IDs match the exported design boards. A node can represent a state of an existing screen.
  const groups = [
    ["首页与找剧", [
      [8,"首页探索","页面","首页主推剧可以直接开看，想换一部也能从热播榜和免费专区找剧。"],
      [9,"排行榜","页面","热播榜分为人气总榜、新剧飙升、完结必看和必追甜宠，点「立即看」就能开播。"],
      [25,"免费短剧","页面","先按观看条件筛选，给想先试看的用户一个明确入口。"],
      [10,"搜索","页面","可以按剧名、角色或题材搜索。想不起片名时，也能查看搜索记录和热搜榜。"],
      [29,"搜索结果","页面","搜索后展示匹配内容，用户能结合封面和剧名确认目标。"],
      [33,"无匹配","空状态","搜索已完成但没有匹配的剧，需要换个关键词。"],
      [21,"查询失败","异常","请求失败时可以重试，避免用户误以为平台没有这部剧。"],
      [30,"加载中","状态","内容尚未返回，先保留首页的区域结构。"],
      [31,"暂无短剧","空状态","请求成功但没有可展示内容，单独给出空状态。"],
      [32,"加载失败","异常","首页内容加载失败时，给出重新加载入口。"]
    ]],
    ["播放与互动", [
      [47,"推荐流","页面","先浏览片段，感兴趣时再进入剧集播放。"],
      [11,"竖屏播放","页面","剧名下方看简介，底部选集栏同时标出当前集、总集数和免费范围。"],
      [55,"剧情简介","弹层","不离开当前剧集也能了解剧情，再切换到选集。"],
      [46,"选集","弹层","高亮当前集，用锁标出付费边界。这里第 6 集可播，第 7 集待解锁。"],
      [51,"播放设置","弹层","把播放偏好收在面板中，减少观看时的常驻控件。"],
      [53,"单集留言","弹层","留言对应当前集，读完后可以回到播放画面。"],
      [38,"试看末集","状态","这张画板用第 6 集表示试看结束，下一集进入解锁流程。"]
    ]],
    ["登录与注册", [
      [76,"登录方式","页面","选择平台账号或邮箱登录，以便同步追剧和观看记录。"],
      [72,"邮箱验证","页面","提示验证码发往哪里、多久可以重发，允许更换邮箱。"],
      [71,"验证码错误","异常","让用户知道哪一步出错，可以重新输入验证码。"],
      [68,"登录成功","状态","明确本次登录已完成，避免用户重复提交。"],
      [62,"忘记密码","页面","先确定用于重设密码的邮箱。"],
      [75,"重设成功","状态","完成重设后，说明下一步可以使用新密码登录。"]
    ]],
    ["解锁与领币", [
      [39,"待解锁","状态","第 7 集锁定。用户可以选金币解锁单集，或查看会员方案。"],
      [90,"确认扣币","弹层","确认前展示本集价格、当前余额和解锁后的余额。"],
      [49,"继续播放","状态","完成解锁后回到第 7 集，接上原来的观看任务。"],
      [94,"金币不足","异常","余额 18、需要 30。告诉用户还差 12 枚金币，并给出领币入口。"],
      [95,"结果待确认","异常","暂时无法确认扣币结果时，重试前需要先核对本集解锁状态。"],
      [12,"每日领币","页面","先看余额和今天能领的签到奖励，再查看每日任务和限时加码。"],
      [93,"金币明细","页面","用户可以回查金币的获取与消耗记录。"]
    ]],
    ["会员与付款", [
      [13,"会员方案","页面","先区分自动续费和一次性时长包，再从开通按钮核对所选方案和应付金额。"],
      [126,"确认订单","页面","付款前核对所选时长包和应付金额。"],
      [119,"付款成功","状态","确认已购买的时长和结果，减少重复支付的顾虑。"],
      [121,"付款失败","异常","显示付款未成功，并提供下一步处理方式。"],
      [109,"我的会员","页面","购买后可以查看自己的会员权益与状态。"],
      [110,"购买订单","页面","用户可从订单列表追溯交易和付款结果。"]
    ]],
    ["我的与观看", [
      [14,"个人中心","页面","从观看记录继续追剧，也可以核对会员有效期、管理续费或联系客服。"],
      [145,"观看记录","页面","用户回来后能找到之前看过的剧，继续观看。"],
      [146,"我的喜欢","页面","保留曾经点赞的内容，方便回看。"],
      [147,"我的追剧","页面","把主动追的剧与浏览过的剧分开。"],
      [164,"选中记录","状态","管理观看记录时明确标记已选内容。"],
      [167,"移除确认","弹层","删除记录前，先让用户确认这次操作影响的范围。"]
    ]],
    ["设置与安全", [
      [204,"账号安全","页面","需要调整账号信息或登录安全时，有集中管理的入口。"],
      [196,"登录设备","页面","查看与账号关联的登录设备。"],
      [193,"语言设置","页面","在偏好设置中提供切换界面语言的入口。"],
      [199,"通知设置","页面","按需要调整消息提醒。"],
      [201,"隐私设置","页面","把隐私选项与登录管理分开。"],
      [190,"退出确认","弹层","退出账号前再次确认，避免误触。"]
    ]],
    ["客服与帮助", [
      [212,"客服中心","页面","遇到问题时，先从服务首页查找处理方式。"],
      [214,"常见问题","页面","用如何横屏播放作为示例，解释具体操作。"],
      [218,"功能反馈","页面","常见问题没有覆盖的情况，可以单独提交说明。"],
      [217,"已提交","状态","告知反馈已收到，避免重复提交。"],
      [216,"处理中","状态","展示仍在处理中的服务记录。"],
      [213,"已完成","状态","将已完成的记录和待处理事项区分开。"]
    ]]
  ];
  const el = id => document.getElementById(id);
  const num = (n, size=2) => String(n).padStart(size,"0");
  const buttons = [], heads = [], entries = [];
  groups.forEach(([title,items], g) => {
    const row = document.createElement("div");
    row.className = "row";
    const head = document.createElement("button");
    head.className = "module";
    head.innerHTML = "<span>"+num(g+1)+"</span>"+title;
    const start = entries.length;
    head.onclick = () => show(start);
    heads.push(head);
    const leaves = document.createElement("div");
    leaves.className = "leaves";
    leaves.setAttribute("role","group");
    leaves.setAttribute("aria-label",title);
    items.forEach(([id,name,type,hint])=>{
      const i = buttons.length;
      const button = document.createElement("button");
      button.dataset.board = num(id,3);
      button.textContent = name;
      button.setAttribute("aria-label",name+" · "+type);
      button.onclick = () => show(i);
      buttons.push(button);
      entries.push({g,id,name,type,hint});
      leaves.append(button);
    });
    row.append(head,leaves);
    el("branches").append(row);
  });

  let current;
  function show(i, save=true){
    current = (i + entries.length) % entries.length;
    const {g,id,name,type,hint} = entries[current];
    heads.forEach((head,k)=>{
      head.parentElement.classList.toggle("active",g===k);
      head.setAttribute("aria-pressed",String(g===k));
    });
    buttons.forEach((b,k)=> b.setAttribute("aria-pressed",String(k===current)));
    el("art").src="./assets/heartreel/"+num(id,3)+".png";
    el("art").alt=groups[g][0]+" · "+name+"高保真稿";
    el("where").textContent=num(g+1)+"　"+groups[g][0];
    el("title").textContent=name;
    const badge = document.createElement("small");
    badge.textContent=type;
    el("title").append(badge);
    el("why").textContent=hint;
    if (save) history.replaceState(null,"","#p"+num(id,3));
  }
  // Keep links to earlier boards working without adding duplicate map nodes.
  const previousBoards = {23:8,24:9,26:10,48:11,91:12,108:13,144:14};
  function readHash() {
    const id = Number(/^#p(\d{3})$/.exec(location.hash)?.[1]);
    const board = previousBoards[id] ?? id;
    show(Math.max(0,entries.findIndex(e => e.id === board)),false);
  }
  readHash();
  window.addEventListener("hashchange",readHash);
  el("prev").onclick=()=>show(current-1);
  el("next").onclick=()=>show(current+1);
  const dialog = document.querySelector("dialog");
  function enlarge(src,title){
    el("large").src=src;
    el("large").alt=title;
    el("large-title").textContent=title;
    dialog.showModal();
    dialog.querySelector(".scroller").scrollTop=0;
  }
  el("zoom").onclick=()=>enlarge(el("art").src,el("art").alt);
  document.querySelectorAll("[data-open]").forEach(a=>a.onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
    e.preventDefault();
    enlarge(a.href,a.dataset.open);
  });
  el("close").onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog) dialog.close()};
  document.addEventListener("keydown",e=>{
    if(dialog.open || e.altKey || e.ctrlKey || e.metaKey || !["ArrowRight","ArrowLeft"].includes(e.key)) return;
    e.preventDefault();
    show(current+(e.key==="ArrowRight"?1:-1));
    if(el("branches").contains(document.activeElement)) buttons[current].focus({preventScroll:true});
  });
})();
