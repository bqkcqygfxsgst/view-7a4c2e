/* Static case demos. All edits stay in memory. */
(() => {
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));

  function switcher(selector, initial, show) {
    const controls = all(selector);
    const select = i => {
      controls.forEach((button, index) => button.setAttribute("aria-pressed", String(index === i)));
      show(i);
    };
    controls.forEach((button, i) => button.addEventListener("click", () => select(i)));
    select(initial);
    return select;
  }

  if (one("[data-cues]")) {
    const cues = [
      "A ribbed glass tumbler on a polished dark stone counter. Frame it in warm window light, with long shadows and a cool blue reflection on the left.",
      one("#prompt").value,
      "A hammered glass tumbler at sunset by the water. Keep a low horizon, warm orange highlights and a pink reflection on the table."
    ];
    const edits = cues.slice();
    const input = one("#prompt");
    const glasses = all(".glass-hits button");
    let active = 1;
    const select = switcher("[data-cues] button", active, i => {
      active = i;
      glasses.forEach((button, k) => button.setAttribute("aria-pressed", String(i === k)));
      input.value = edits[i];
      one("#prompt-state").textContent = edits[i] === cues[i] ? "已填入示例，可编辑" : "已保留你的修改";
    });
    glasses.forEach((button, i) => button.onclick = () => select(i));
    input.oninput = () => {
      edits[active] = input.value;
      one("#prompt-state").textContent = "切换场景会保留修改";
    };
    one("#reset").onclick = () => { edits[active] = cues[active]; select(active); };

    const checks = [
      ["先录入一条完整的作品记录","在后台添加作品，填好封面和作品链接。保存后刷新官网，检查封面能否显示，点开后能否看到对应的作品。"],
      [one("#qa-title").textContent,one("#qa-detail").textContent]
    ];
    switcher("[data-qa] button", 1, i => {
      ["#qa-title","#qa-detail"].forEach((id, k) => one(id).textContent = checks[i][k]);
    });
    const terms = [
      [one("#search-page").textContent,one("#search-term").textContent,one("#search-title").textContent,one("#search-copy").textContent],
      ["画质增强页","ai image enhancer","How can I make a blurry photo look clearer?","上传照片，使用画质增强工具处理。把原图和处理后的照片放到同样大小，对比发丝、衣料纹理等细节是否更清楚。"]
    ];
    switcher("[data-seo] button", 0, i => {
      ["#search-page","#search-term","#search-title","#search-copy"].forEach((id, k) => one(id).textContent = terms[i][k]);
    });
    setupFilms();
  }

  function setupFilms() {
    const videos = all(".filmstrip video");
    const labels = all(".filmstrip figcaption span");
    const [master] = videos;
    const play = one("#play");
    const time = one("#time");
    const marks = all("[data-time]");
    const captions = [
      ["还靠在椅背上","还靠在椅背上","足球从右侧入画"],
      labels.map(item => item.textContent),
      ["已经坐直","坐稳后看向镜头","坐稳后看向镜头"]
    ];
    let running = false, frame = 0, generation = 0, lastMark, started = false;
    function display(t) {
      time.value = t;
      one("#clock").textContent = t.toFixed(2) + " / 8 s";
      const mark = marks.findIndex(button => Math.abs(t - Number(button.dataset.time)) < .021);
      if (mark === lastMark) return;
      lastMark = mark;
      marks.forEach((b,i) => b.setAttribute("aria-pressed", String(i === mark)));
      labels.forEach((label,i) => label.textContent = mark < 0 ? "同一时间点" : captions[mark][i]);
    }
    function pause() {
      running = false;
      generation++;
      cancelAnimationFrame(frame);
      videos.forEach(v => v.pause());
      play.textContent = "同步播放";
    }
    function seek(t) {
      started = true;
      pause();
      videos.forEach(v => v.currentTime = t);
      display(t);
    }
    function update() {
      if (!running) return;
      const t = master.currentTime;
      if (t >= 8 || master.ended) return seek(0);
      display(t);
      for (const v of videos.slice(1)) if (!v.seeking && Math.abs(t-v.currentTime) > .09) v.currentTime = t;
      frame = requestAnimationFrame(update);
    }
    videos.forEach(v => {
      v.muted = true;
      const ready = () => { if (!running) v.currentTime = +time.value; };
      if (v.readyState >= 1) ready();
      else v.addEventListener("loadedmetadata", ready, {once:true});
    });
    display(+time.value);
    const note = one("#play-note");
    const originalNote = note.textContent;
    play.onclick = async () => {
      if (running) return seek(master.currentTime);
      if (!started || master.currentTime >= 7.98) seek(0);
      const turn = ++generation;
      running = true;
      play.textContent = "暂停";
      note.textContent = originalNote;
      try {
        await Promise.all(videos.map(v => v.play()));
        if (generation === turn) update();
      } catch {
        if (generation !== turn) return;
        pause();
        note.textContent = "暂时无法播放全部样片，当前浏览器可尝试重新加载或查看下方静帧。";
        if (!one("#stills")) {
          const stills = document.createElement("div");
          stills.id="stills";
          stills.className="filmstrip";
          videos.forEach((v,i) => {
            const img=new Image();
            img.src=v.poster;
            img.alt="样片 "+(i+1)+" 的 2.25 秒静帧";
            stills.append(img);
          });
          note.after(stills);
        }
      }
    };
    time.oninput = () => seek(+time.value);
    marks.forEach(b => b.onclick = () => seek(+b.dataset.time));
    document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
    window.addEventListener("pagehide", pause);
  }

  if (one("[data-reel]")) {
    const steps = all("[data-step]");
    const shotLink = one(".selected-board");
    const stepAlt = [
      "第 5 集播放页，底部可以选集",
      "第 7 集未解锁，可用金币或查看会员方案",
      "确认本集价格、当前余额与解锁后的余额",
      "金币不足提示，还差 12 枚，并提供前往领币入口",
      "解锁结果未确认，用户可重试并核对本次解锁"
    ];
    switcher("[data-step]", 3, i => {
      const step = steps[i];
      const id = step.dataset.step;
      shotLink.href = "./heartreel-map.html#p"+id;
      shotLink.querySelector("img").src = "./assets/heartreel/"+id+".png";
      shotLink.querySelector("img").alt = stepAlt[i];
      shotLink.querySelector("span").textContent = "在地图中查看「"+step.textContent+"」 ↗";
    });
    const states = [
      [55, "剧情简介", "简介和选集放在同一个面板。点选集标签，就可以从了解剧情切换到挑选集数。"],
      [46, "选集", one("#reel-note").textContent],
      [38, "第 6 集", "第 6 集仍在试看范围内。选集面板收起，用户可以直接继续看。"],
      [39, "解锁第 7 集", "第 7 集是这组稿件中首个锁定集。页面展示单集价格和余额，用户可以选金币解锁、查看会员方案，或回到选集。"]
    ];
    const select = switcher("[data-reel] button", 1, i => {
      const [id,title,text] = states[i];
      const image = one("#reel-display");
      image.src="./assets/heartreel/"+String(id).padStart(3,"0")+".png";
      image.alt=title+"画板";
      one("#reel-caption").textContent=title;
      one("#reel-note").textContent=text;
      all(".devices figure:last-child .hot").forEach(b => b.hidden = i !== 1);
    });
    all("[data-state]").forEach(b => b.onclick = () => {
      const i = Number(b.dataset.state);
      select(i);
      if (b.hidden) all("[data-reel] button")[i].focus({preventScroll:true});
    });
  }

  if (one("[data-clean]")) {
    const states = [
      ["done",one("#change").textContent,one("#change-copy").textContent,one("#observe").textContent],
      ["scan","让扫描提示和按钮容易区分","设备正在扫描，用户只需等待。原来的橙色底和阴影让扫描提示看起来很像按钮。我去掉按钮样式，改用图标和文字展示进度。","后续可以请第一次使用的人打开应用，观察他们是否仍会尝试点击扫描提示。"],
      ["info","三个入口，同样可用","存储、内存和电池都能查看详情。原稿只有存储入口用了实心按钮，另外两个容易被忽略。我统一了三个 Check 按钮的样式。","后续可以让用户找到电池详情，记录第一次点击的位置和所花时间。"]
    ];
    const buttons = all("[data-clean] button");
    switcher("[data-clean] button", 0, i => {
      const [name,headline,why,note] = states[i];
      one("#change").textContent = headline;
      one("#change-copy").textContent = why;
      one("#observe").textContent = note;
      ["before","after"].forEach((side,index) => {
        const image = one("#"+side);
        image.src = "./assets/product/"+name+"-"+side+".png";
        image.alt = buttons[i].textContent + (index ? "调整后" : "调整前");
      });
    });
    const dialog = one("#zoom");
    all(".devices .screen").forEach(b => b.onclick = () => {
      const img = b.querySelector("img");
      one("#zoom img").src = img.src;
      one("#zoom img").alt = img.alt;
      dialog.showModal();
    });
    one("#zoom button").onclick = () => dialog.close();
    dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  }

  if (one("[data-article]")) {
    const inputs = [one("#headline"),one("#paragraph")];
    const originals = [
      inputs.map(e => e.value),
      ["当老故事遇见新舞台","灯光慢慢收窄，台上只剩一个人。舞台上的空间变了，观众也开始从这个角色的眼睛里重新看故事。"],
      ["从学一段身段开始","先看一遍，再跟着做一遍。手腕什么时候停，眼睛朝哪里看，往往要在反复练习中才能体会。"]
    ];
    const drafts = originals.map(pair => pair.slice());
    let current;
    function preview() {
      const [title,body] = drafts[current];
      one("#laid-title").textContent = title || "小标题";
      one("#laid-body").textContent = body || "输入正文后在这里预览";
      const changed = drafts[current].some((value,i) => value !== originals[current][i]);
      one("#draft-tip").textContent = changed ? "已更新预览，切换章节会保留修改" : "编辑文字可实时预览";
    }
    const select = switcher("[data-article] button", 0, i => {
      current=i;
      one("#chapter").textContent="0"+(i+1)+"　 /　 "+all("[data-article] button")[i].textContent;
      inputs.forEach((e,k) => e.value = drafts[i][k]);
      preview();
    });
    inputs.forEach((e,i) => e.oninput = () => { drafts[current][i]=e.value; preview(); });
    one("#restore").onclick = () => { drafts[current]=originals[current].slice(); select(current); };
  }
})();

(() => {
  const gallery = document.querySelector(".web-dialog");
  if (!gallery) return;
  const art = gallery.querySelector("#web-art");
  const scroller = art.parentElement;
  const size = gallery.querySelector("#web-size");
  const fit = actual => {
    scroller.classList.toggle("actual",actual);
    scroller.scrollTo(0,0);
    size.textContent = actual ? "适应宽度" : "原始尺寸";
  };
  size.onclick = () => fit(!scroller.classList.contains("actual"));
  document.querySelectorAll("[data-web]").forEach(link => {
    link.addEventListener("click", e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      art.src = link.href;
      art.alt = link.querySelector("img")?.alt || "Seedance 版本对比区设计稿";
      gallery.querySelector("#web-title").textContent = art.alt;
      gallery.showModal();
      fit(false);
    });
  });
  gallery.querySelector("#web-close").onclick = () => gallery.close();
  gallery.addEventListener("click",e=>{ if(e.target===gallery)gallery.close(); });
  const example = document.querySelector("#video");
  const openFromHash = () => {if(location.hash==="#video") example.open = true;};
  openFromHash();
  window.addEventListener("hashchange",openFromHash);
  example.addEventListener("toggle",()=>{
    if(!example.open && Array.from(example.querySelectorAll("video")).some(v=>!v.paused)) {
      example.querySelector("#play").click();
    }
  });
})();
