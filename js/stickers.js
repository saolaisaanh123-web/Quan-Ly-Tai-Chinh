const stickerNames = { greeting:'Lời chào', success:'Lưu thành công', empty:'Sổ trống', budget_warning:'Nhắc ngân sách', milestone:'Mốc tiết kiệm' };
const stickerPaths = Object.fromEntries(Object.keys(stickerNames).map(name => [name, 'assets/stickers/sticker_'+name+'.webp']));
function showSticker(context) {
  return Object.hasOwn(stickerPaths,context) ? '<img class="sticker" alt="" onerror="this.hidden=true" src="'+stickerPaths[context]+'">' : '';
}
