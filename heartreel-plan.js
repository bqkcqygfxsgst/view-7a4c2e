(() => {
  "use strict";
  // Each entry pairs an early board or candidate with a related, independently numbered later design.
  const branches = [
    ["看下一集", [
      ["推荐视频流", [
        [6,"推荐流","先看推荐片段，感兴趣时再进入这部剧的播放页。",47,"推荐流"],
        [39,"本集看完","在推荐流里播完本集后，给想追下去的人一个进入剧集的入口。",38,"试看末集"],
        [32,"暂无影片","推荐列表为空时，说明还没有可看的内容。",47,"推荐流"],
        [33,"加载失败","加载失败时保留重试入口，与推荐列表为空区分开。",47,"推荐流"]
      ]],
      ["播放器与剧集", [
        [7,"竖屏播放","在竖屏页内观看横向视频，剧名下方看简介，底部查看免费集数和选集。",11,"竖屏播放"],
        [9,"选集","选集面板要同时回答两个问题。现在看到哪一集？下一集能不能直接看？后续稿用高亮和锁标分别提示。",46,"选集"],
        [8,"剧集详情","从播放画面拉起详情，关闭面板后继续看剧。",55,"剧情简介"],
        [38,"剧情简介","从剧名进入时先看剧情，从集数进入时先看选集。后续稿把这两个入口放进同一面板。",55,"剧情简介"],
        [10,"播放设置","倍速等低频操作收进设置面板，减少画面上的常驻控件。",51,"播放设置"],
        [40,"播放失败","播放页加载失败时，告诉用户可以重试，避免误以为本集需要解锁。",11,"竖屏播放"]
      ]],
      ["金币解锁", [
        [41,"待解锁","选中锁定集后，先说明观看条件，再让用户决定如何解锁。",39,"待解锁"],
        [11,"金币解锁","确认前展示本集所需金币、当前余额和解锁后余额。",90,"确认扣币"],
        [42,"登录后解锁","需要账号时先完成登录，再接回用户想看的那一集。",76,"登录方式"],
        [43,"会员专属","会员专属集需要明确标出观看条件，并能查看会员方案。",13,"会员方案"],
        [44,"金币不足","余额不够时，显示还差多少金币，并提供领币入口。",94,"金币不足"],
        [45,"解锁重试","如果上次扣币结果还没确认，先核对该集是否已经解锁，再决定要不要重新提交。",95,"结果待确认"],
        ["back","解锁后返回原集","从解锁流程回到刚才选中的那一集，省去再次找剧和选集的步骤。",49,"继续播放"]
      ]]
    ]],
    ["找剧与互动", [
      ["内容探索与首页", [
        [1,"首页探索","没有明确片名时，从首页推荐、榜单或免费专区开始找剧。",8,"首页探索"],
        [2,"排行榜","希望快速做选择时，可按排名浏览剧集。",9,"排行榜"],
        [3,"免费短剧","给想先试看的用户一个单独的找剧入口。",25,"免费短剧"],
        [28,"本周推荐","从首页推荐区进入完整列表，继续浏览同类内容。",8,"首页探索"],
        [29,"加载中","内容返回前保留首页区块，让用户知道页面还在加载。",30,"加载中"],
        [30,"暂无短剧","请求已完成但没有可展示的剧集时，显示空状态。",31,"暂无短剧"],
        [31,"加载失败","请求出错时提供重新加载入口，与暂无内容分开处理。",32,"加载失败"]
      ]],
      ["搜索系统", [
        [4,"搜索","知道剧名时，可以从搜索框直接找剧。",10,"搜索"],
        [5,"搜索结果","用封面和剧名帮助用户确认要看的剧。",29,"搜索结果"],
        [34,"无匹配","查询已完成但没有匹配内容，提示换个关键词。",33,"无匹配"],
        [35,"查询失败","查询没有完成时，保留原关键词以便再次尝试。",21,"查询失败"]
      ]],
      ["评论与互动", [
        [36,"单集留言","把讨论留在当前集的面板里。即使暂缓独立社区，用户仍能围绕一集剧情留言。",53,"单集留言"],
        [37,"暂无留言","本集还没人留言时，显示空状态，保留发表第一条留言的入口。",53,"单集留言"]
      ]]
    ]],
    ["金币与订单", [
      ["签到与任务奖励", [
        [12,"每日领币","从金币不足提示进入每日领币页，查看今天能否领取。",12,"每日领币"],
        [13,"签到成功","完成签到后给出奖励反馈，说明这次操作的结果。",12,"每日领币"],
        [46,"访客领币","未登录时，先提示领取奖励需要的账号条件。",12,"每日领币"],
        [47,"已领取","当天已领过的奖励显示为已领取，避免重复操作。",12,"每日领币"]
      ]],
      ["金币钱包", [
        [14,"金币明细","把获得和消耗金币的记录放在一起，方便核对余额变化。",93,"金币明细"]
      ]],
      ["VIP 会员", [
        [15,"会员方案","区分自动续费和一次性时长包，在开通按钮上核对所选方案和应付金额。",13,"会员方案"],
        [16,"我的会员","购买后可回到个人中心查看当前会员权益。",109,"我的会员"],
        [56,"一次性时长包","购买前确认这次购买的会员时长和应付金额。",126,"确认订单"],
        [57,"我的时长包","购买后能回查自己已有的会员时长。",109,"我的会员"],
        [58,"到期停用","区分本期还能观看和本期结束后停用，避免用户误解停用时间。",109,"我的会员"],
        [59,"无法结账","还没有进入结账页时，单独说明跳转失败，避免和扣款失败混在一起。",126,"确认订单"],
        [60,"结账成功","确认购买成功后，引导用户回到个人中心核对会员状态。",119,"付款成功"]
      ]],
      ["订单与支付", [
        [17,"购买订单","在订单列表里回查每次购买与付款结果。",110,"购买订单"],
        [61,"付款失败","指出未成功付款的订单，方便用户继续处理。",121,"付款失败"],
        [62,"暂无订单","没有购买记录时，说明列表为空的原因。",110,"购买订单"]
      ]]
    ]],
    ["账号与服务", [
      ["登录与认证", [
        [18,"登录","从需要身份的操作进入登录，先选择登录方式。",76,"登录方式"],
        [19,"输入验证码","显示验证码收件地址，允许更换邮箱或重新发送。",72,"邮箱验证"],
        [20,"验证码错误","验证码输入有误时，保留重新输入的机会。",71,"验证码错误"],
        [48,"验证码过期","过期后需要重新获取验证码，继续尝试旧码无法完成登录。",72,"邮箱验证"],
        ["success","登录成功","完成身份验证后给出成功反馈，再回到触发登录的页面。",68,"登录成功"]
      ]],
      ["个人中心与设置", [
        [21,"个人中心","把观看记录、追剧、金币与会员管理集中到个人入口。",14,"个人中心"],
        [49,"访客主页","未登录时，区分可直接查看的入口和需要账号的个人内容。",14,"个人中心"],
        [22,"观看记录","按观看历史找到之前看过的剧，接着上次的进度看。",145,"观看记录"],
        [23,"我的点赞","收集主动点过赞的内容，方便再次浏览。",146,"我的喜欢"],
        [50,"我的追剧","把主动追的剧和仅浏览过的剧分开。",147,"我的追剧"],
        [51,"暂无追剧","还没有追剧时，提示如何把喜欢的剧加入列表。",147,"我的追剧"],
        [52,"编辑资料","把个人资料的查看和编辑分开，避免浏览时误改。",14,"个人中心"],
        [53,"消息通知","在个人中心集中查看收到的消息。后续地图另列了通知偏好设置。",199,"通知设置"],
        [54,"暂无消息","没有通知时显示空列表，和关闭消息提醒区分开。",199,"通知设置"],
        [24,"设置","从个人中心进入设置，再按需要选择语言、账号等选项。",193,"语言设置"],
        [55,"语言设置","在偏好设置里切换界面语言。",193,"语言设置"],
        [25,"退出确认","退出当前账号前增加确认步骤，减少误触。",190,"退出确认"],
        ["privacy","隐私设置","单独整理隐私选项，和登录设备等账号安全操作分开。",201,"隐私设置"],
        ["safety","账号安全","把账号信息和登录安全相关操作放在一起。",204,"账号安全"]
      ]],
      ["客服与售后", [
        ["help","客服中心","遇到使用问题时，先从帮助入口查找解决方式。",212,"客服中心"],
        ["faq","常见问题","将常见问题按主题整理，方便用户快速找到说明。",214,"常见问题"],
        ["feedback","提交反馈","现有说明没有解决问题时，允许用户补充描述并提交。",218,"功能反馈"],
        ["progress","处理进度","提交后可回查当前处理状态，避免重复提交同一问题。",216,"处理中"]
      ]]
    ]]
  ];

  const el = id => document.getElementById(id);
  const create = (tag, cls, label = "") => {
    const item = document.createElement(tag);
    item.className = cls;
    item.textContent = label;
    return item;
  };
  const pad = (n, width = 2) => String(n).padStart(width, "0");
  const mobile = matchMedia("(max-width: 54rem)");
  const tree = el("tree"), detail = el("details"), query = el("query");
  const filters = [...el("filters").querySelectorAll("button")];
  const leaves = [], rows = [], groups = [];
  let filter = "all", current;
  branches.forEach(([title, modules], index) => {
    const branch = create("section", "branch");
    const list = create("div", "list");
    const heading = create("h2", "root", title);
    heading.id = "group-" + index;
    branch.setAttribute("aria-labelledby", heading.id);
    branch.append(heading, list);
    tree.append(branch);
    groups.push(branch);
    modules.forEach(([name, nodes]) => {
      const row = create("section", "row");
      const holder = create("div", "leaves");
      row.append(create("h3", "module", name), holder);
      list.append(row);
      rows.push(row);
      nodes.forEach(([id, label, rule, ref, related]) => {
        const type = typeof id === "number" ? "board" : "idea";
        const key = type === "board" ? "b" + pad(id) : id;
        const button = create("button", type, label);
        button.setAttribute("aria-label", name+" · "+label+(type === "idea" ? "（待补候选）" : ""));
        button.setAttribute("aria-pressed", "false");
        button.setAttribute("aria-controls", "details");
        if (type === "idea") button.prepend(create("span", "diamond"));
        const terms = [title, name, label, key, type === "board" ? pad(id) : "待补候选"].join(" ").toLowerCase();
        const leaf = {button, row, key, id, type, name, label, terms, rule, ref, related, focus: index===0};
        button.onclick = () => select(leaf, true);
        holder.append(button);
        leaves.push(leaf);
      });
    });
  });

  function position() {
    if (mobile.matches && current) current.row.append(detail);
    else tree.after(detail);
  }
  function select(leaf, save=false) {
    if (current) {
      current.button.setAttribute("aria-pressed", "false");
      current.row.classList.remove("active");
    }
    current = leaf;
    detail.hidden = !leaf;
    if (!leaf) return;
    leaf.button.setAttribute("aria-pressed","true");
    leaf.row.classList.add("active");
    el("module").textContent = leaf.name;
    el("status").textContent = leaf.type==="board" ? "早期画板 " + pad(leaf.id) : "待补候选";
    el("node").textContent = leaf.label;
    el("rule").textContent = leaf.rule;
    el("related").textContent = leaf.related + " ↗";
    el("later").href = "./heartreel-map.html#p" + pad(leaf.ref,3);
    el("preview").src = "./assets/heartreel/" + pad(leaf.ref,3) + ".png";
    position();
    if (save) {
      history.replaceState(null, "", "#"+leaf.key);
      if (mobile.matches) leaf.row.scrollIntoView({block:"nearest"});
    }
  }
  function render(preferred) {
    const words = query.value.toLowerCase().trim().split(/\s+/);
    for (const button of filters) button.setAttribute("aria-pressed", String(button.dataset.filter===filter));
    for (const leaf of leaves) {
      const pass = filter === "all" || filter === leaf.type || (filter === "focus" && leaf.focus);
      leaf.button.hidden = !pass || !words.every(word => leaf.terms.includes(word));
    }
    for (const row of rows) row.hidden = !row.querySelector("button:not([hidden])");
    for (const group of groups) group.hidden = !group.querySelector(".row:not([hidden])");
    const visible = leaves.filter(leaf => !leaf.button.hidden);
    el("count").textContent = visible.length+" 个节点";
    el("empty").hidden = !!visible.length;
    tree.hidden = !visible.length;
    select(visible.find(leaf => leaf.key === preferred) || visible[0]);
  }
  for (const button of filters) button.onclick = () => {
    filter = button.dataset.filter;
    render(filter === "all" || filter === "focus" ? "b09" : current?.key);
  };
  query.oninput = () => render(current?.key);
  el("clear").onclick = () => {
    filter = "all";
    query.value = "";
    render("b09");
    query.focus();
  };
  mobile.addEventListener("change",position);
  const load = () => {
    filter = "all";
    query.value = "";
    render(location.hash.slice(1) || "b09");
    if (location.hash==="#"+current.key) current.row.scrollIntoView({block:"nearest"});
  };
  window.addEventListener("hashchange", load);
  load();
})();
