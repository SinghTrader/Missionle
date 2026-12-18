      : "daily";
    if (next === mode) return;

    mode = next;
    const practice = mode === "practice";
    const archive = mode === "archive";
    setHidden($("daily-countdown") || $("timer")?.parentElement, mode !== "daily");
    setText($("play-title"), practice ? "Practice flight" : archive ? "Mission Archive" : "Today's mission");
    setHidden($("change-practice-theme"), !practice);
    setHidden($("practice-report-actions"), !practice);
    setHidden($("practice-retry"), !practice);
    setHidden($("archive-back"), !archive);
    setHidden($("archive-report-actions"), !archive);
    const shares = $("report-share") || $("share")?.closest?.(".route-share");
    setHidden(shares, archive);
    if (!shares) setHidden($("share"), archive);
    setText($("report-status"), practice ? "Practice complete" : archive ? "Archive mission complete" : "Mission complete");
    setHidden($("archive-picker"), true);
    setHidden($("practice-picker"), true);

    if (practice) {
      showPracticePicker();
    } else if (archive) {
      showArchive();
    } else {
      url.searchParams.delete("mode");
      window.history.replaceState(window.history.state, "", url);
      practiceTheme = "";
      game.hidden = false;
      startDay(currentDay());
      tick();
      resizeMap();
    }
  }

  $("practice-form")?.addEventListener("submit", event => {
    event.preventDefault();
    startPractice(event.submitter?.value || $("practice-theme")?.value);
  });
  $("change-practice-theme")?.addEventListener("click", showPracticePicker);
  $("report-change-theme")?.addEventListener("click", showPracticePicker);
  $("practice-retry")?.addEventListener("click", () => startPractice(practiceTheme));
  $("archive-back")?.addEventListener("click", showArchive);
  $("archive-report-back")?.addEventListener("click", showArchive);
  window.addEventListener("hashchange", syncPlayMode);

  function node(tag, label, className) {
    const element = document.createElement(tag);
    if (label !== undefined) element.textContent = label;
    if (className) element.className = className;
