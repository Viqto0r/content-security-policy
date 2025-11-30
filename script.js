const testInlineScript = () => {
  const result = document.getElementById('csp-result')
  result.innerHTML = `
        <h4>Тест встроенного скрипта:</h4>
        <p>Попытка выполнить: <code>&lt;script&gt;alert('XSS')&lt;/script&gt;</code></p>
        <p>Текущая CSP: <code>script-src 'self'</code></p>
        <div class="test-output" id="inline-script-output">Тестируем...</div>
    `

  const script = document.createElement('script')
  script.textContent = `document.getElementById('inline-script-output').innerHTML = '<span class="error">Встроенный скрипт выполнился (CSP не сработал)</span>'`
  document.body.appendChild(script)

  setTimeout(() => {
    const output = document.getElementById('inline-script-output')
    if (output.textContent === 'Тестируем...') {
      output.innerHTML =
        '<span class="success">CSP заблокировал встроенный скрипт</span><br>' +
        '<small>Ошибка в консоли: Executing inline script violates CSP directive</small>'
    }
  }, 100)
}

const testExternalScript = () => {
  const result = document.getElementById('csp-result')
  result.innerHTML = `
        <h4>Тест внешнего скрипта:</h4>
        <p>Попытка загрузить: <code>https://cdnjs.cloudflare.com/ajax/libs/jquery/3.6.0/jquery.min.js</code></p>
        <p>Текущая CSP: <code>script-src 'self'</code></p>
        <div class="test-output" id="external-script-output">Тестируем...</div>
    `

  const testScript = document.createElement('script')
  testScript.src =
    'https://cdnjs.cloudflare.com/ajax/libs/jquery/3.6.0/jquery.min.js'
  testScript.onload = () => {
    document.getElementById('external-script-output').innerHTML =
      '<span class="error">Внешний скрипт загрузился (CSP не сработал)</span><br>' +
      '<small>jQuery загружен: ' +
      (typeof jQuery !== 'undefined' ? 'да' : 'нет') +
      '</small>'
  }
  testScript.onerror = () => {
    document.getElementById('external-script-output').innerHTML =
      '<span class="success">CSP заблокировал внешний скрипт</span><br>' +
      '<small>Ошибка в консоли: Loading the script violates Content Security Policy</small>'
  }

  document.head.appendChild(testScript)
}

const testEval = () => {
  const result = document.getElementById('csp-result')
  result.innerHTML = `
        <h4>Тест функции eval():</h4>
        <p>Попытка выполнить: <code>eval("alert('XSS')")</code></p>
        <p>Текущая CSP: <code>script-src 'self'</code></p>
        <div class="test-output" id="eval-output">Тестируем...</div>
    `

  try {
    const result = eval(`"eval executed"`)
    document.getElementById('eval-output').innerHTML =
      '<span class="error">eval() выполнился (CSP не сработал)</span><br>' +
      '<small>Результат: ' +
      result +
      '</small>'
  } catch (e) {
    document.getElementById('eval-output').innerHTML =
      '<span class="success">CSP заблокировал eval()</span><br>' +
      '<small>Ошибка: ' +
      e.message +
      '</small>'
  }
}

const testInlineEvent = () => {
  const result = document.getElementById('csp-result')
  result.innerHTML = `
        <h4>Тест inline событий:</h4>
        <p>Попытка создать: <code>&lt;button onclick="alert('XSS')"&gt;Click&lt;/button&gt;</code></p>
        <p>Текущая CSP: <code>script-src 'self'</code></p>
        <div class="test-output" id="inline-event-output">Тестируем...</div>
    `

  const button = document.createElement('button')
  button.textContent = 'Тест кнопка с inline событием'
  button.setAttribute(
    'onclick',
    "document.getElementById('inline-event-output').innerHTML = '<span class=\\'error\\'>Inline событие сработало (CSP не сработал)</span>'"
  )
  button.style.margin = '10px'
  button.style.padding = '8px 15px'
  button.style.background = '#6c757d'
  button.style.color = 'white'
  button.style.border = 'none'
  button.style.borderRadius = '3px'
  button.style.cursor = 'pointer'

  button.addEventListener('click', () => {
    setTimeout(() => {
      const output = document.getElementById('inline-event-output')
      if (!output.innerHTML.includes('Inline событие сработало')) {
        output.innerHTML =
          '<span class="success">CSP заблокировал inline событие</span><br>' +
          '<small>Inline JavaScript не выполнился</small>'
      }
    }, 100)
  })

  result.appendChild(button)
  document.getElementById('inline-event-output').innerHTML =
    '<span class="success">Кнопка создана</span><br>' +
    '<small>Нажмите на кнопку чтобы проверить блокировку inline событий</small>'
}

const showWelcomeMessage = () => {
  const result = document.getElementById('csp-result')
  const isCSPEnabled =
    document.querySelector('meta[http-equiv="Content-Security-Policy"]') !==
    null

  result.innerHTML = `
        <h4>Добро пожаловать на страницу тестирования CSP!</h4>
        <p><strong>Статус CSP:</strong> ${
          isCSPEnabled
            ? '<span class="success">ВКЛЮЧЕН</span>'
            : '<span class="error">ВЫКЛЮЧЕН</span>'
        }</p>
        
        <p><strong>Выберите один из тестов:</strong></p>
        <ul>
            <li><strong>Встроенный скрипт</strong> - проверка блокировки inline JavaScript</li>
            <li><strong>Внешний скрипт</strong> - проверка блокировки скриптов с других доменов</li>
            <li><strong>Функция eval()</strong> - проверка блокировки динамического выполнения кода</li>
            <li><strong>Inline события</strong> - проверка блокировки обработчиков событий в HTML</li>
        </ul>
        
        <p><strong>Совет:</strong> Откройте консоль браузера (F12) чтобы увидеть реальные ошибки CSP!</p>
    `
}

const init = () => {
  document
    .getElementById('test-inline-script')
    .addEventListener('click', testInlineScript)
  document
    .getElementById('test-external-script')
    .addEventListener('click', testExternalScript)
  document.getElementById('test-eval').addEventListener('click', testEval)
  document
    .getElementById('test-inline-event')
    .addEventListener('click', testInlineEvent)

  showWelcomeMessage()
}

document.addEventListener('DOMContentLoaded', init)
