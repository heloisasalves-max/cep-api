// 1. CAPTURA DOS ELEMENTOS DO DOM
const form = document.getElementById('formulario-endereco');
const campoCep = document.getElementById('campo-cep');
const botaoBuscar = document.getElementById('botao-buscar');
const botaoConcluir = document.getElementById('botao-concluir');
const mensagemStatus = document.getElementById('mensagem-status');

const campoLogradouro = document.getElementById('campo-logradouro');
const campoBairro = document.getElementById('campo-bairro');
const campoCidade = document.getElementById('campo-cidade');
const campoEstado = document.getElementById('campo-estado');
const campoNumero = document.getElementById('campo-numero');
const campoComplemento = document.getElementById('campo-complemento');

// DESAFIO EXTRA 1: Máscara dinâmica de CEP (00000-000)
campoCep.addEventListener('input', (evento) => {
    let valor = evento.target.value.replace(/\D/g, ''); // Remove tudo que não é dígito
    if (valor.length > 5) {
        valor = valor.replace(/^(\d{5})(\d)/, '$1-$2');
    }
    evento.target.value = valor;
});

// 2. ESCUTA DO EVENTO DE SUBMISSÃO (BUSCA DE CEP)
form.addEventListener('submit', async (evento) => {
    evento.preventDefault(); // Impede o recarregamento automático da página

    mensagemStatus.textContent = '';
    mensagemStatus.className = 'mensagem';

    // Sanitização: remove caracteres não numéricos
    const cepLimpo = campoCep.value.replace(/\D/g, '');

    if (cepLimpo.length !== 8) {
        exibirMensagem('O CEP informado deve conter exatamente 8 dígitos.', 'erro');
        limparCamposEndereco();
        return;
    }

    const url = `https://viacep.com.br/ws/${cepLimpo}/json/`;

    try {
        // DESAFIO EXTRA 2: Bloqueia o botão para impedir cliques duplicados
        botaoBuscar.disabled = true;
        botaoBuscar.textContent = 'Buscando...';
        exibirMensagem('Consultando CEP nos servidores...', 'carregando');

        // 1º await: Aguarda o servidor responder cabeçalho e status HTTP
        const resposta = await fetch(url);

        if (!resposta.ok) {
            throw new Error(`Erro HTTP: ${resposta.status}`);
        }

        // 2º await: Lê o corpo da resposta e converte o JSON em objeto JS
        const dados = await resposta.json();

        // Checagem defensiva: ViaCEP retorna HTTP 200 com { erro: true } quando não acha
        if (dados.erro) {
            exibirMensagem('CEP não encontrado na base de dados nacional.', 'erro');
            limparCamposEndereco();
            return;
        }

        // Preenchimento dos campos no DOM (atenção às chaves exatas do contrato)
        campoLogradouro.value = dados.logradouro;
        campoBairro.value = dados.bairro;
        campoCidade.value = dados.localidade;
        campoEstado.value = dados.uf;

        mensagemStatus.textContent = '';
        campoNumero.focus(); // Direciona o cursor para o campo Número
    } catch (erro) {
        console.error('Falha de conexão com a API:', erro);
        exibirMensagem(
            'Não foi possível consultar o CEP. Verifique sua conexão e tente novamente.',
            'erro',
        );
        limparCamposEndereco();
    } finally {
        // Restaura o botão independente de sucesso ou falha
        botaoBuscar.disabled = false;
        botaoBuscar.textContent = 'Buscar';
    }
});

// DESAFIO EXTRA 3: Validação e alerta ao clicar em "Concluir Cadastro"
botaoConcluir.addEventListener('click', () => {
    if (!campoLogradouro.value || !campoNumero.value.trim()) {
        exibirMensagem('Busque um CEP válido e preencha o número antes de concluir.', 'erro');
        return;
    }

    const complemento = campoComplemento.value.trim() ? ` - ${campoComplemento.value.trim()}` : '';
    const enderecoCompleto = `${campoLogradouro.value}, ${campoNumero.value.trim()}${complemento} - ${campoBairro.value}, ${campoCidade.value}/${campoEstado.value}`;

    exibirMensagem('Cadastro concluído com sucesso!', 'sucesso');
    alert(`Endereço cadastrado:\n${enderecoCompleto}`);
});

function limparCamposEndereco() {
    campoLogradouro.value = '';
    campoBairro.value = '';
    campoCidade.value = '';
    campoEstado.value = '';
}

function exibirMensagem(texto, tipo) {
    mensagemStatus.textContent = texto;
    mensagemStatus.className = `mensagem ${tipo}`;
}
