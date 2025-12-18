// pages/index.js
export default function Home() {
    return (
      <html lang="uk">
        <head>
          <meta charSet="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>Завантажити фото в R2</title>
          <style dangerouslySetInnerHTML={{ __html: `
            @import url('https://fonts.googleapis.com/css2?family=Comfortaa:wght@300..700&display=swap');
            *{box-sizing:border-box}body{margin:0;padding:0;font-family:"Comfortaa",sans-serif;background:#f8f9fa;display:flex;justify-content:center;align-items:center;min-height:100vh}
            .container{background:white;padding:30px;border-radius:12px;box-shadow:0 0 20px rgba(0,0,0,.1);max-width:520px;width:100%}
            h1{font-size:22px;text-align:center;margin-bottom:20px}
            .upload-area{border:2px dashed #007bff;padding:40px;border-radius:10px;text-align:center;cursor:pointer;position:relative;transition:.3s}
            .upload-area.ready{border-color:#28a745}
            .upload-area::before{content:'+';font-size:50px;color:#007bff;display:block}
            .upload-area.ready::before{content:'✓';color:#28a745}
            .file-count{position:absolute;top:8px;right:10px;background:#28a745;color:white;padding:4px 10px;border-radius:20px;font-size:14px;display:none}
            .upload-area.ready .file-count{display:block}
            #fileInput{position:absolute;inset:0;opacity:0;cursor:pointer}
            button.primary{width:100%;margin-top:20px;padding:12px;background:#007bff;color:white;border:none;border-radius:6px;font-size:16px;cursor:pointer}
            button.primary:disabled{background:#6c757d;cursor:not-allowed}
            .loader{border:4px solid #f3f3f3;border-top:4px solid #007bff;border-radius:50%;width:40px;height:40px;animation:s 1s linear infinite;margin:20px auto;display:none}
            @keyframes s{to{transform:rotate(360deg)}}
            #result{margin-top:20px}
            .file-row{background:#f1f3f5;padding:10px;border-radius:8px;margin-bottom:10px;display:flex;flex-wrap:wrap;gap:8px;font-size:14px}
            .file-status{margin-left:auto;color:#666}
            .link-btn{background:#007bff;color:white;border:none;padding:5px 10px;border-radius:4px;cursor:pointer;font-size:13px}
            .toast{position:fixed;top:20px;right:20px;background:#28a745;color:white;padding:12px 20px;border-radius:6px;opacity:0;transition:.3s}
            .toast.show{opacity:1}
            .clear-btn{position:fixed;top:20px;right:20px;background:#dc3545;color:white;border:none;padding:10px 15px;border-radius:6px;cursor:pointer}
            .clear-btn:disabled{opacity:.5;cursor:not-allowed}
            a{color:#007bff;word-break:break-all}
          ` }} />
        </head>
        <body>
          <button className="clear-btn" id="clearBtn" onClick={() => window.clearResults()} disabled>
            Очистити
          </button>
  
          <div className="container">
            <h1>Завантажте фото</h1>
            <div className="upload-area" id="dropArea">
              <span className="file-count" id="fileCount"></span>
              <input type="file" id="fileInput" accept="image/*" multiple />
            </div>
            <button className="primary" id="uploadBtn" onClick={() => window.uploadImage()}>
              Отримати посилання
            </button>
            <div id="loader" className="loader"></div>
            <div id="result"></div>
            <div id="toast" className="toast">Скопійовано!</div>
          </div>
  
          <script dangerouslySetInnerHTML={{ __html: `
            window.clearResults = function() {
              document.getElementById('result').innerHTML = '';
              document.getElementById('fileInput').value = '';
              updateFileCount();
              document.getElementById('clearBtn').disabled = true;
            };
  
            const MAX_FILES = 10;
            const fileInput = document.getElementById('fileInput');
            const dropArea = document.getElementById('dropArea');
            const fileCount = document.getElementById('fileCount');
            const resultDiv = document.getElementById('result');
            const loader = document.getElementById('loader');
            const toast = document.getElementById('toast');
            const clearBtn = document.getElementById('clearBtn');
            const uploadBtn = document.getElementById('uploadBtn');
  
            function updateFileCount() {
              const c = fileInput.files.length;
              fileCount.textContent = c || '';
              dropArea.classList.toggle('ready', c > 0);
            }
  
            fileInput.addEventListener('change', () => {
              if (fileInput.files.length > MAX_FILES) {
                alert(\`Максимум \${MAX_FILES} фото!\`);
                fileInput.value = '';
              }
              updateFileCount();
            });
  
            dropArea.addEventListener('dragover', e => { e.preventDefault(); dropArea.style.background = '#eef6ff'; });
            dropArea.addEventListener('dragleave', () => dropArea.style.background = '');
            dropArea.addEventListener('drop', e => {
              e.preventDefault(); dropArea.style.background = '';
              fileInput.files = e.dataTransfer.files;
              updateFileCount();
            });
  
            async function resizeImage(file, maxW = 1600, q = 0.85) {
              return new Promise(r => {
                if (!file.type.startsWith('image/')) return r(file);
                const reader = new FileReader();
                reader.onload = e => {
                  const img = new Image();
                  img.onload = () => {
                    if (img.width <= maxW) return r(file);
                    const canvas = document.createElement('canvas');
                    const ratio = maxW / img.width;
                    canvas.width = img.width * ratio;
                    canvas.height = img.height * ratio;
                    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                    canvas.toBlob(blob => {
                      r(new File([blob], file.name.replace(/\\.[^/.]+$/, ".jpg"), {type: 'image/jpeg'}));
                    }, 'image/jpeg', q);
                  };
                  img.src = e.target.result;
                };
                reader.readAsDataURL(file);
              });
            }
  
            window.uploadImage = async function() {
              if (!fileInput.files.length) return alert('Виберіть фото!');
              uploadBtn.disabled = true; loader.style.display = 'block'; resultDiv.innerHTML = ''; clearBtn.disabled = true;
              const files = Array.from(fileInput.files).slice(0, MAX_FILES);
              for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const row = document.createElement('div');
                row.className = 'file-row';
                row.innerHTML = \`<strong>\${i+1}. \${file.name}</strong><span class="file-status">Оптимізація...</span>\`;
                resultDiv.appendChild(row);
                try {
                  const optFile = await resizeImage(file);
                  row.querySelector('.file-status').textContent = 'Отримую дозвіл...';
                  const res = await fetch(\`/api/upload?filename=\${encodeURIComponent(optFile.name)}&contentType=\${encodeURIComponent(optFile.type)}\`);
                  const data = await res.json();
                  if (!res.ok) throw new Error(data.error || 'Сервер');
                  row.querySelector('.file-status').textContent = 'Завантаження...';
                  const up = await fetch(data.signedUrl, {method: 'PUT', body: optFile, headers: {'Content-Type': optFile.type}});
                  if (!up.ok) throw new Error('R2 помилка');
                  const url = data.url;
                  row.querySelector('.file-status').innerHTML = \`Готово <button class="link-btn" onclick="navigator.clipboard.writeText('\${url}');toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2000)">Копіювати</button>\`;
                  row.innerHTML += \`<div style="width:100%;margin-top:8px"><a href="\${url}" target="_blank">\${url}</a></div>\`;
                } catch (e) {
                  row.querySelector('.file-status').textContent = 'Помилка: ' + e.message;
                }
              }
              loader.style.display = 'none'; uploadBtn.disabled = false; clearBtn.disabled = false;
            };
  
            updateFileCount();
          ` }} />
        </body>
      </html>
    );
  }

  