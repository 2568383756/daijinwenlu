/* Offline Canvas renderer. All pattern resources are packaged square WebP files. */
(function () {
  'use strict';

  var CACHE_LIMIT = 12;
  var cache = new Map();
  var pending = new Map();
  var requests = new WeakMap();
  var grounds = {paper: '#F5F1E6', jade: '#214C43', ink: '#16241D', rose: '#B46152'};
  var forms = {square: [1080, 1080], bookmark: [540, 1350], scroll: [1440, 720]};
  var serif = '"Songti SC",STSong,SimSun,serif';
  var sans = '"PingFang SC","Microsoft YaHei",Arial,sans-serif';

  function finite(value, fallback) {
    var number = Number(value);
    return Number.isFinite(number) ? number : fallback;
  }

  function touch(key, image) {
    cache.delete(key);
    while (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value);
    cache.set(key, image);
    return image;
  }

  function localImage(key, src) {
    if (cache.has(key)) return Promise.resolve(touch(key, cache.get(key)));
    if (pending.has(key)) return pending.get(key);
    if (typeof src !== 'string' || !/^(?:\.\/)?assets\/[A-Za-z0-9_./-]+$/.test(src) || src.indexOf('..') !== -1) {
      return Promise.reject(new Error('纹样资源路径无效'));
    }
    var promise = new Promise(function (resolve, reject) {
      var image = new Image();
      image.onload = function () {
        image.onload = null;
        image.onerror = null;
        if (!image.naturalWidth || !image.naturalHeight) {
          reject(new Error('纹样图像为空'));
          return;
        }
        resolve(touch(key, image));
      };
      image.onerror = function () {
        image.onload = null;
        image.onerror = null;
        reject(new Error('图片未能载入 请重试'));
      };
      image.src = src;
    });
    pending.set(key, promise);
    return promise.then(function (image) {
      pending.delete(key);
      return image;
    }, function (error) {
      pending.delete(key);
      throw error;
    });
  }

  function load(id) {
    var patterns = window.DAIJIN_STUDIO_PATTERNS || [];
    for (var i = 0; i < patterns.length; i += 1) {
      if (patterns[i].id === id) return localImage(id, patterns[i].src);
    }
    return Promise.reject(new Error('未找到所选纹样'));
  }

  function tile(ctx, image, x, y, size, angle, flipX, flipY) {
    var width = image.naturalWidth;
    var height = image.naturalHeight;
    var side = Math.min(width, height);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, size, size);
    ctx.clip();
    ctx.translate(x + size / 2, y + size / 2);
    ctx.rotate(angle * Math.PI / 180);
    ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
    ctx.drawImage(image, (width - side) / 2, (height - side) / 2, side, side, -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  function snapshot(state) {
    var source = state || {};
    var turns = {};
    Object.keys(source.turns || {}).forEach(function (key) {
      if (/^\d{1,2}:-?\d{1,2}$/.test(key)) turns[key] = finite(source.turns[key], 0) % 360;
    });
    return {
      main: source.main,
      pair: source.pair,
      form: Object.prototype.hasOwnProperty.call(forms, source.form) ? source.form : 'square',
      layout: ['grid', 'mirror', 'offset', 'patchwork'].indexOf(source.layout) >= 0 ? source.layout : 'grid',
      density: Math.max(2, Math.min(8, Math.round(finite(source.density, 4)))),
      gap: Math.max(0, Math.min(16, finite(source.gap, 0))),
      ground: Object.prototype.hasOwnProperty.call(grounds, source.ground) ? source.ground : 'paper',
      border: source.border === true,
      rotation: finite(source.rotation, 0) % 360,
      turns: turns
    };
  }

  async function paint(canvas, state, W, H) {
    if (!canvas || typeof canvas.getContext !== 'function') throw new TypeError('需要有效的画布');
    var current = snapshot(state);
    var width = W === undefined ? forms[current.form][0] : Math.floor(Number(W));
    var height = H === undefined ? forms[current.form][1] : Math.floor(Number(H));
    if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) throw new TypeError('画布尺寸无效');
    var request = (requests.get(canvas) || 0) + 1;
    requests.set(canvas, request);
    var images;
    try {
      images = await Promise.all([load(current.main), load(current.pair)]);
    } catch (error) {
      if (requests.get(canvas) !== request) return null;
      throw error;
    }
    // A slow image from an earlier selection must not replace the current artwork.
    if (requests.get(canvas) !== request) return null;
    var ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('当前环境无法使用画布');
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    var cells = [];
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = grounds[current.ground];
    ctx.fillRect(0, 0, width, height);
    var frame = current.border ? Math.min(width, height) * 0.065 : 0;
    var inset = frame ? frame + Math.min(width, height) * 0.016 : 0;
    var fieldW = width - inset * 2;
    var fieldH = height - inset * 2;
    var step = fieldW / current.density;
    var gap = step * current.gap / 100;
    ctx.save();
    ctx.beginPath();
    ctx.rect(inset, inset, fieldW, fieldH);
    ctx.clip();
    for (var row = 0; row < Math.ceil(fieldH / step) + 1; row += 1) {
      var offset = current.layout === 'offset' && row % 2 ? step / 2 : 0;
      for (var col = -1; col < current.density + 1; col += 1) {
        var x = inset + col * step + offset + gap / 2;
        var y = inset + row * step + gap / 2;
        var size = step - gap;
        var image = current.layout === 'patchwork' && (row + col) % 2 !== 0 ? images[1] : images[0];
        var key = row + ':' + col;
        var angle = current.rotation + (current.turns[key] || 0);
        tile(ctx, image, x, y, size, angle, current.layout === 'mirror' && col % 2 !== 0, current.layout === 'mirror' && row % 2 !== 0);
        if (x + size > inset && x < inset + fieldW && y < inset + fieldH) cells.push({key: key, x: x, y: y, size: size});
      }
    }
    ctx.restore();
    if (frame) {
      var edge = Math.min(width, height) * 0.012;
      for (var bx = edge; bx < width - edge; bx += frame) {
        tile(ctx, images[1], bx, edge, frame, 0, false, false);
        tile(ctx, images[1], bx, height - edge - frame, frame, 180, false, false);
      }
      for (var by = edge + frame; by < height - edge - frame; by += frame) {
        tile(ctx, images[1], edge, by, frame, 90, false, false);
        tile(ctx, images[1], width - edge - frame, by, frame, 270, false, false);
      }
      ctx.strokeStyle = grounds[current.ground];
      ctx.lineWidth = edge * 0.65;
      ctx.strokeRect(edge / 2, edge / 2, width - edge, height - edge);
      ctx.strokeStyle = '#C6A35B';
      ctx.lineWidth = Math.max(2, edge * 0.12);
      ctx.strokeRect(inset - edge * 0.35, inset - edge * 0.35, width - 2 * inset + edge * 0.7, height - 2 * inset + edge * 0.7);
    }
    ctx.restore();
    return cells;
  }

  function trackedWidth(ctx, text, gap) {
    var width = Math.max(0, text.length - 1) * gap;
    for (var i = 0; i < text.length; i += 1) width += ctx.measureText(text.charAt(i)).width;
    return width;
  }

  function trackedText(ctx, text, x, y, gap) {
    for (var i = 0; i < text.length; i += 1) {
      var glyph = text.charAt(i);
      ctx.fillText(glyph, x, y);
      x += ctx.measureText(glyph).width + gap;
    }
  }

  function brandDimensions(ctx, scale, portrait) {
    var size = (portrait ? 60 : 48) * scale;
    var gap = (portrait ? 8 : 7) * scale;
    var seal = (portrait ? 84 : 76) * scale;
    var space = 24 * scale;
    ctx.font = size + 'px ' + serif;
    var titleWidth = trackedWidth(ctx, '傣锦纹录', gap);
    ctx.font = (portrait ? 22 : 18) * scale + 'px ' + sans;
    var subtitleWidth = trackedWidth(ctx, 'DAI BROCADE ARCHIVE', 1.7 * scale);
    return {size: size, gap: gap, seal: seal, space: space, width: seal + space + Math.max(titleWidth, subtitleWidth)};
  }

  function drawBrand(ctx, logo, x, cy, scale, portrait) {
    var brand = brandDimensions(ctx, scale, portrait);
    var ratio = Math.min(brand.seal / logo.naturalWidth, brand.seal / logo.naturalHeight);
    var logoW = logo.naturalWidth * ratio;
    var logoH = logo.naturalHeight * ratio;
    ctx.drawImage(logo, x + (brand.seal - logoW) / 2, cy - logoH / 2, logoW, logoH);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = grounds.jade;
    ctx.font = brand.size + 'px ' + serif;
    trackedText(ctx, '傣锦纹录', x + brand.seal + brand.space, cy - 12 * scale, brand.gap);
    ctx.fillStyle = '#6B7A6C';
    ctx.font = (portrait ? 22 : 18) * scale + 'px ' + sans;
    trackedText(ctx, 'DAI BROCADE ARCHIVE', x + brand.seal + brand.space, cy + 27 * scale, 1.7 * scale);
  }

  function dateTime() {
    var date = new Date(Date.now() + 8 * 60 * 60 * 1000);
    var pad = function (number) { return ('0' + number).slice(-2); };
    return date.getUTCFullYear() + '.' + pad(date.getUTCMonth() + 1) + '.' + pad(date.getUTCDate()) + ' ' + pad(date.getUTCHours()) + ':' + pad(date.getUTCMinutes());
  }

  function perforations(ctx, width, height, scale) {
    var radius = Math.max(1, 5 * scale);
    var pitch = Math.max(6, 23 * scale);
    var horizontal = Math.max(1, Math.floor(width / pitch) - 1);
    var vertical = Math.max(1, Math.floor(height / pitch) - 1);
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    for (var i = 1; i <= horizontal; i += 1) {
      var x = i * width / (horizontal + 1);
      ctx.moveTo(x + radius, 0); ctx.arc(x, 0, radius, 0, Math.PI * 2);
      ctx.moveTo(x + radius, height); ctx.arc(x, height, radius, 0, Math.PI * 2);
    }
    for (var j = 1; j <= vertical; j += 1) {
      var y = j * height / (vertical + 1);
      ctx.moveTo(radius, y); ctx.arc(0, y, radius, 0, Math.PI * 2);
      ctx.moveTo(width + radius, y); ctx.arc(width, y, radius, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  }

  async function exportArtwork(source) {
    var width = source && Math.floor(Number(source.width));
    var height = source && Math.floor(Number(source.height));
    if (!source || typeof source.getContext !== 'function' || !Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) throw new TypeError('需要已绘制的作品画布');
    var scale = Math.min(width, height) / 1600;
    var portrait = height / width > 1.5;
    var margin = Math.max(8, Math.round(96 * scale));
    var footerHeight = Math.max(30, Math.round((portrait ? 300 : 208) * scale));
    var output = document.createElement('canvas');
    output.width = width + margin * 2;
    output.height = height + margin * 2 + footerHeight;
    var ctx = output.getContext('2d');
    if (!ctx) throw new Error('当前环境无法使用画布');
    var stamp = dateTime();
    ctx.fillStyle = grounds.paper;
    ctx.fillRect(0, 0, output.width, output.height);
    var outer = Math.max(3, 18 * scale);
    var inner = Math.max(1, 7 * scale);
    ctx.lineWidth = Math.max(1, 2 * scale);
    ctx.strokeStyle = '#C6A35B';
    ctx.strokeRect(margin - outer, margin - outer, width + outer * 2, height + outer * 2);
    ctx.lineWidth = Math.max(0.75, 1.1 * scale);
    ctx.strokeStyle = 'rgba(33,76,67,0.35)';
    ctx.strokeRect(margin - inner, margin - inner, width + inner * 2, height + inner * 2);
    // Copy before awaiting the logo so a later UI edit cannot change this export.
    ctx.clearRect(margin, margin, width, height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source, margin, margin);
    ctx.imageSmoothingEnabled = true;
    var logo = await localImage('@logo', './assets/logo.png');
    var footerY = margin + height;
    if (portrait) {
      var brand = brandDimensions(ctx, scale, true);
      drawBrand(ctx, logo, margin + (width - brand.width) / 2, footerY + 105 * scale, scale, true);
      ctx.font = 34 * scale + 'px ' + sans;
      ctx.fillStyle = '#6B7A6C';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(stamp, margin + width / 2, footerY + 235 * scale);
    } else {
      var typeScale = Math.min(width / 1600, scale * 2);
      drawBrand(ctx, logo, margin + 12 * scale, footerY + 110 * scale, typeScale, false);
      ctx.font = 30 * typeScale + 'px ' + sans;
      ctx.fillStyle = '#6B7A6C';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(stamp, margin + width - 12 * scale, footerY + 110 * scale);
    }
    perforations(ctx, output.width, output.height, scale);
    if (output.dataset) {
      output.dataset.generatedAt = stamp;
      output.dataset.timeZone = 'Asia/Shanghai';
    }
    return output;
  }

  window.DaijinRenderer = {load: load, paint: paint, export: exportArtwork};
})();
