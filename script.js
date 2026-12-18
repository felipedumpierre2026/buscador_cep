// ---------- Elementos ----------
const inputCep = document.getElementById('cep');
const btnBuscar = document.getElementById('btnBuscar');
const mensagem = document.getElementById('mensagem');
const resultado = document.getElementById('resultado');
const btnCopiar = document.getElementById('btnCopiar');

const inputUf = document.getElementById('uf');
const inputCidade = document.getElementById('cidade');
const inputRua = document.getElementById('rua');
const btnBuscarEndereco = document.getElementById('btnBuscarEndereco');
const mensagemEndereco = document.getElementById('mensagemEndereco');
const listaEnderecos = document.getElementById('listaEnderecos');

// Guarda o endereço mostrado na tela, para o botão "Copiar"
let enderecoAtual = '';

// ---------- Funções auxiliares ----------
function mostrarMensagem(elemento, texto, erro = true) {
  elemento.style.color = erro ? '#c0392b' : '#555';
  elemento.textContent = texto;
}

function formatarCep(valor) {
  const numeros = valor.replace(/\D/g, '').slice(0, 8);
  if (numeros.length > 5) {
    return numeros.slice(0, 5) + '-' + numeros.slice(5);
  }
  return numeros;
}

// Mostra um endereço no card de resultado
function mostrarResultado(dados) {
  document.getElementById('rCep').textContent = dados.cep || 'Não informado';
  document.getElementById('rLogradouro').textContent = dados.logradouro || 'Não informado';
  document.getElementById('rBairro').textContent = dados.bairro || 'Não informado';
  document.getElementById('rCidade').textContent = dados.localidade || 'Não informado';
  document.getElementById('rEstado').textContent = dados.uf || 'Não informado';

  enderecoAtual =
    `${dados.logradouro || ''}, ${dados.bairro || ''}, ` +
    `${dados.localidade} - ${dados.uf}, CEP ${dados.cep}`;

  btnCopiar.textContent = 'Copiar endereço';
  resultado.hidden = false;
}

// ---------- Busca por CEP ----------
inputCep.addEventListener('input', () => {
  inputCep.value = formatarCep(inputCep.value);
});

btnBuscar.addEventListener('click', buscarCep);
inputCep.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') buscarCep();
});

async function buscarCep() {
  const cep = inputCep.value.replace(/\D/g, '');

  mensagem.textContent = '';
  resultado.hidden = true;

  if (cep.length !== 8) {
    mostrarMensagem(mensagem, 'Digite um CEP com 8 números.');
    return;
  }

  btnBuscar.disabled = true;

  try {
    mostrarMensagem(mensagem, 'Buscando...', false);

    const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    if (!resposta.ok) throw new Error('Falha na requisição');
    const dados = await resposta.json();

    if (dados.erro) {
      mostrarMensagem(mensagem, 'CEP não encontrado.');
      return;
    }

    mensagem.textContent = '';
    mostrarResultado(dados);
  } catch (erro) {
    console.error(erro);
    mostrarMensagem(mensagem, 'Erro ao buscar. Verifique sua conexão.');
  } finally {
    btnBuscar.disabled = false;
  }
}

// ---------- Copiar endereço ----------
btnCopiar.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(enderecoAtual);
    btnCopiar.textContent = 'Copiado!';
  } catch (erro) {
    console.error(erro);
    btnCopiar.textContent = 'Não foi possível copiar';
  }
});

// ---------- Busca por endereço ----------
btnBuscarEndereco.addEventListener('click', buscarPorEndereco);
[inputUf, inputCidade, inputRua].forEach((campo) => {
  campo.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') buscarPorEndereco();
  });
});

async function buscarPorEndereco() {
  const uf = inputUf.value.trim().toUpperCase();
  const cidade = inputCidade.value.trim();
  const rua = inputRua.value.trim();

  mensagemEndereco.textContent = '';
  listaEnderecos.innerHTML = '';

  if (uf.length !== 2 || cidade.length < 3 || rua.length < 3) {
    mostrarMensagem(
      mensagemEndereco,
      'Preencha a UF (2 letras), a cidade e a rua (mínimo 3 letras).'
    );
    return;
  }

  btnBuscarEndereco.disabled = true;

  try {
    mostrarMensagem(mensagemEndereco, 'Buscando...', false);

    // encodeURIComponent cuida de espaços e acentos
    const url =
      `https://viacep.com.br/ws/${encodeURIComponent(uf)}/` +
      `${encodeURIComponent(cidade)}/${encodeURIComponent(rua)}/json/`;

    const resposta = await fetch(url);
    if (!resposta.ok) throw new Error('Falha na requisição');
    const dados = await resposta.json();

    if (!Array.isArray(dados) || dados.length === 0) {
      mostrarMensagem(mensagemEndereco, 'Nenhum endereço encontrado.');
      return;
    }

    mostrarMensagem(
      mensagemEndereco,
      `${dados.length} resultado(s). Clique em um para ver os detalhes.`,
      false
    );

    dados.forEach((item) => {
      const li = document.createElement('li');
      li.textContent =
        `${item.logradouro} - ${item.bairro || 'sem bairro'} (CEP ${item.cep})`;

      li.addEventListener('click', () => {
        inputCep.value = formatarCep(item.cep);
        mensagem.textContent = '';
        mostrarResultado(item);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });

      listaEnderecos.appendChild(li);
    });
  } catch (erro) {
    console.error(erro);
    mostrarMensagem(mensagemEndereco, 'Erro ao buscar. Verifique sua conexão.');
  } finally {
    btnBuscarEndereco.disabled = false;
  }
}