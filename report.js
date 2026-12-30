/* "Report this question" dialog, shared by local and provider questions. */
window.SN = window.SN || {};

(function (SN) {
  "use strict";
  var esc = SN.esc;

  SN.openReport = function (provider, questionId) {
    if (!questionId) return;
    var dlg = document.createElement("dialog");
    dlg.className = "report-dialog";
    dlg.innerHTML =
      '<form method="dialog" class="report-form">' +
        '<h3 style="margin-bottom:4px">Report this question</h3>' +
        '<p class="faint" style="font-size:12px">Reference: ' + esc(provider) + ' · ' + esc(String(questionId).slice(0, 40)) + '</p>' +
        '<div class="field"><label for="rp-reason">What is wrong?</label><select id="rp-reason">' +
          '<option value="wrong_answer">The answer is wrong</option>' +
          '<option value="typo">Typo or formatting</option>' +
          '<option value="unclear">Unclear question</option>' +
          '<option value="missing_image">Missing image</option>' +
          '<option value="other">Other</option>' +
        '</select></div>' +
        '<div class="field"><label for="rp-msg">Details (optional)</label><textarea id="rp-msg" placeholder="What did you expect?"></textarea></div>' +
        '<div class="btn-row" style="justify-content:flex-end">' +
          '<button class="btn btn--secondary" value="cancel" data-cancel>Cancel</button>' +
          '<button class="btn btn--primary" value="send" data-send>Send report</button>' +
        '</div>' +
      '</form>';
    document.body.appendChild(dlg);
    dlg.showModal();
    dlg.addEventListener("close", function () { dlg.remove(); });
    dlg.querySelector("[data-cancel]").addEventListener("click", function (e) { e.preventDefault(); dlg.close(); });
    dlg.querySelector("[data-send]").addEventListener("click", function (e) {
      e.preventDefault();
      var send = dlg.querySelector("[data-send]");
      send.disabled = true;
      fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider: provider, questionId: questionId, reason: dlg.querySelector("#rp-reason").value, message: dlg.querySelector("#rp-msg").value })
      }).then(function (res) {
        return res.json().then(function (json) {
          if (!res.ok) throw new Error(json.error || "Server error");
          SN.anim.toast("Report sent. Thank you.");
          dlg.close();
        });
      }).catch(function (err) {
        SN.anim.toast("Could not send the report: " + err.message, "bad");
        send.disabled = false;
      });
    });
  };
})(window.SN);
