// Importações necessárias
import http from 'k6/http';
import { check } from 'k6';
import { urlbase, host_header, user } from './config.js';

// ⬇️ ALTERAÇÃO: Tente usar o endpoint /login, que é comum para o POST

export const urllogin = `${urlbase}/login/logar`; 
// Se /login não funcionar, mude de volta para: `${BASE_URL}/login/logar`

// ⬇️ A função login agora RECEBE o token como argumento
export function login(user, token){ 

    if(!token){
        console.error('Token CSRF não encontrado. Login não pode ser feito.');
        return null;
    }
    
    // ⬇️ ALTERAÇÃO: Payload com 'email' e 'passwd' (conforme JMeter)
    const payload = `Email=${encodeURIComponent(user.usuario)}`+
                    `&Passwd=${encodeURIComponent(user.senha)}`+
                    `&csrf_d4sign=${encodeURIComponent(token)}`+
                    `&r=`;
    
    const params ={ 
        headers:{
            'Content-Type':'application/x-www-form-urlencoded',
            // ⬇️ ADICIONADO: Header Host, que pode ser necessário
            'Host': 'stage.d4sign.com.br' 
        },
        redirects: 0,
        tags: { name: 'Login' } // Tag para métricas específicas
    };

    const res = http.post(urllogin, payload, params);
    
    // Check para 302
    const loginSuccess = check(res, {'Login Bem Sucedido (JSON com login_cliente:1)': (r) => r.status === 200 && r.json('login_cliente') === 1});
    
    if (!loginSuccess) {
        // ⬇️ ADICIONADO: Se o status não for 302, imprime o corpo para debug
        console.error(`❌ Login Falhou! Status: ${res.status}.`);
        console.error(`Corpo da Resposta do POST (DEBUG): ${res.body.substring(0, 500)}`);
    }

    return res;

}

