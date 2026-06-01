document.addEventListener('DOMContentLoaded', () => {
    const cnpjInput = document.getElementById('cnpj');
    const spinner = document.getElementById('spinner');
    const autoFields = document.getElementById('auto-fields');
    const form = document.getElementById('partnerForm');
    
    // Objeto temporário para guardar o endereço resolvido da BrasilAPI
    let enderecoResolvido = 'Endereço não informado';

    // Máscara de CNPJ (00.000.000/0000-00)
    cnpjInput.addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        
        if (value.length > 14) value = value.slice(0, 14);

        value = value.replace(/^(\d{2})(\d)/, '$1.$2');
        value = value.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
        value = value.replace(/\.(\d{3})(\d)/, '.$1/$2');
        value = value.replace(/(\d{4})(\d)/, '$1-$2');
        
        e.target.value = value;

        // Se o CNPJ estiver completo (14 dígitos limpos), chama a API
        const cnpjLimpo = value.replace(/\D/g, '');
        if (cnpjLimpo.length === 14) {
            buscarCNPJ(cnpjLimpo);
        } else {
            resetValidation();
        }
    });

    // Função de busca de CNPJ via BrasilAPI
    async function buscarCNPJ(cnpj) {
        spinner.classList.remove('hidden');
        resetValidation();

        try {
            const response = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${cnpj}`);
            if (!response.ok) {
                throw new Error('CNPJ não encontrado ou inválido.');
            }
            
            const data = await response.json();
            
            // Preenche os campos de Razão Social e Nome Fantasia
            document.getElementById('razao_social').value = data.razao_social || '';
            document.getElementById('nome_fantasia').value = data.nome_fantasia || data.razao_social || '';
            
            // Preenche e formata e-mail e telefone
            document.getElementById('email').value = data.email || '';
            
            let telefoneFormatado = '';
            if (data.ddd_telefone_1) {
                const tel = data.ddd_telefone_1.replace(/\D/g, '');
                if (tel.length === 10) {
                    telefoneFormatado = `(${tel.slice(0, 2)}) ${tel.slice(2, 6)}-${tel.slice(6)}`;
                } else if (tel.length === 11) {
                    telefoneFormatado = `(${tel.slice(0, 2)}) ${tel.slice(2, 7)}-${tel.slice(7)}`;
                } else {
                    telefoneFormatado = data.ddd_telefone_1;
                }
            }
            document.getElementById('telefone').value = telefoneFormatado;

            // Extração de endereço inteligente a partir do retorno da BrasilAPI
            const logradouro = data.logradouro || '';
            const numero = data.numero || '';
            const complemento = data.complemento ? ` - ${data.complemento}` : '';
            const bairro = data.bairro ? `, ${data.bairro}` : '';
            const municipio = data.municipio ? ` - ${data.municipio}` : '';
            const uf = data.uf ? `/${data.uf}` : '';
            const cep = data.cep ? ` - CEP: ${data.cep.replace(/^(\d{5})(\d{3})/, '$1-$2')}` : '';
            
            if (logradouro) {
                enderecoResolvido = `${logradouro}, ${numero}${complemento}${bairro}${municipio}${uf}${cep}`;
            } else {
                enderecoResolvido = 'Endereço não disponível no cadastro do CNPJ';
            }

            // Validação visual de Sucesso
            cnpjInput.classList.remove('input-invalid');
            cnpjInput.classList.add('input-valid');
            autoFields.classList.remove('hidden');
            
        } catch (error) {
            console.error('Erro na busca do CNPJ:', error);
            cnpjInput.classList.add('input-invalid');
            autoFields.classList.add('hidden');
        } finally {
            spinner.classList.add('hidden');
        }
    }

    // Reseta validações e esconde os campos extras
    function resetValidation() {
        cnpjInput.classList.remove('input-valid', 'input-invalid');
        autoFields.classList.add('hidden');
        enderecoResolvido = 'Endereço não informado';
    }

    // Submissão do formulário para o Backend Node.js
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const payload = {
            cnpj: cnpjInput.value.replace(/\D/g, ''),
            razao_social: document.getElementById('razao_social').value,
            nome_fantasia: document.getElementById('nome_fantasia').value,
            email: document.getElementById('email').value,
            telefone: document.getElementById('telefone').value,
            endereco: enderecoResolvido // Passa o endereço completo estruturado a partir da BrasilAPI
        };

        try {
            const res = await fetch('http://localhost:3000/api/parceiros', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const responseData = await res.json();

            if (res.ok) {
                alert('Cadastro realizado com sucesso! B2B Drinks dá as boas-vindas ao novo parceiro.');
                form.reset();
                resetValidation();
            } else {
                alert(`Erro ao realizar cadastro: ${responseData.error || 'Erro desconhecido.'}`);
            }
        } catch (error) {
            console.error('Erro na submissão:', error);
            alert('Falha na comunicação com o servidor. Verifique se o backend está rodando localmente na porta 3000.');
        }
    });
});
