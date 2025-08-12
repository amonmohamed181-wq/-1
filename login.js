const adminNumber = "201030154528"; // رقم واتساب دولي ثابت

document.getElementById('verifyBtn').addEventListener('click', () => {
  const phone = document.getElementById('playerPhone').value.trim();
  if (!phone) {
    alert("من فضلك ادخل رقم هاتفك");
    return;
  }

  const msg = encodeURIComponent(`طلب تفعيل لعبة أديال الملوك\nرقم الهاتف: ${phone}\nالوقت: ${new Date().toLocaleString()}`);
  const waLink = `https://wa.me/${adminNumber}?text=${msg}`;
  window.open(waLink, '_blank');

  document.getElementById('message').innerText = "تم إرسال طلب التحقق. انتظر قبول الإدارة.";

  // حفظ رقم الهاتف لاستخدامه لاحقاً
  localStorage.setItem('playerPhone', phone);
});

document.getElementById('loginBtn').addEventListener('click', () => {
  const code = document.getElementById('activationCode').value.trim();
  const correctCode = "asdfghjklA1@"; // الكود الثابت

  if (!code) {
    alert("من فضلك أدخل كود التفعيل");
    return;
  }

  if (code === correctCode) {
    localStorage.setItem('playerLogged', 'true');
    window.location.href = 'game.html';
  } else {
    alert("كود التفعيل غير صحيح");
  }
});
