import express from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

async function startServer() {
  const app = express();
  app.use(express.json());

  // API de Busca Inteligente com Gemini
  app.post("/api/gemini/search", async (req, res) => {
    try {
      const { prompt, trucks } = req.body;
      
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ 
          error: "A chave de API do Gemini não está configurada no servidor. Por favor, adicione GEMINI_API_KEY nas configurações de Secrets do AI Studio." 
        });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const systemInstruction = `Você é o assistente inteligente de busca do portal "Caminhões à Venda".
Seu objetivo é analisar o prompt de busca em linguagem natural do usuário (ex: "quero um truck azul no Paraná com menos de 400 mil km") e filtrar a lista de caminhões fornecida para retornar apenas os IDs dos caminhões que correspondem à busca.
Retorne APENAS um array JSON de strings contendo os IDs encontrados. Não adicione nenhuma explicação antes ou depois do JSON. Exemplo de retorno: ["tr-1", "tr-4"]`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Lista de Caminhões:\n${JSON.stringify(trucks, null, 2)}\n\nPrompt de Busca: "${prompt}"`,
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json"
        }
      });

      const text = response.text || "[]";
      try {
        const ids = JSON.parse(text);
        res.json({ ids });
      } catch (e) {
        res.json({ ids: [] });
      }
    } catch (error: any) {
      console.error("Erro na busca inteligente Gemini:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // API de Assistente do Desenvolvedor com IA (Gemini)
  app.post("/api/gemini/dev-assistant", async (req, res) => {
    try {
      const { prompt, logs, currentConfig } = req.body;
      
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ 
          error: "A chave de API do Gemini não está configurada no servidor. Por favor, adicione GEMINI_API_KEY nas configurações de Secrets do AI Studio." 
        });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const systemInstruction = `Você é um Engenheiro de IA Sênior especialista em desenvolvimento mobile híbrido (React Native, Expo, TypeScript e Supabase) e Cloud Native do aplicativo "Caminhões à Venda".
Sua missão é auxiliar o desenvolvedor no console do painel a otimizar, debugar, simular comportamentos, sugerir novas soluções arquiteturais, validar scripts do Supabase Postgres ou analisar os logs de depuração do emulador.
Seja técnico, pragmático, incentive boas práticas e dê soluções em formato Markdown rico com exemplos práticos de código prontos para uso em ambiente de produção.`;

      let userMessage = `Prompt do Desenvolvedor: "${prompt || 'Analise a saúde do app mobile com base nos logs atuais.'}"\n\n`;
      
      if (logs && logs.length > 0) {
        userMessage += `=== LOGS DE DEPURAÇÃO DO SIMULADOR EM TEMPO REAL ===\n${JSON.stringify(logs, null, 2)}\n\n`;
      }
      
      if (currentConfig) {
        userMessage += `=== ARQUIVO APP.JSON (EXPO) ATUAL ===\n${JSON.stringify(currentConfig, null, 2)}\n\n`;
      }

      userMessage += `Por favor, analise as informações acima e forneça um relatório rico, claro e com dicas práticas de melhorias de interface, correção de bugs, otimização de código React Native/Expo e banco de dados Supabase.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: userMessage,
        config: {
          systemInstruction: systemInstruction,
        }
      });

      res.json({ response: response.text });
    } catch (error: any) {
      console.error("Erro no assistente do desenvolvedor Gemini:", error);
      res.status(500).json({ error: error.message || "Erro interno na IA do assistente" });
    }
  });

  // API de Geração de Copy de Vendas para Redes Sociais com Gemini
  app.post("/api/gemini/marketing-copy", async (req, res) => {
    try {
      const { truck, tone } = req.body;
      if (!truck) {
        return res.status(400).json({ error: "Caminhão não selecionado para a copy." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ 
          error: "A chave de API do Gemini não está configurada no servidor. Por favor, adicione GEMINI_API_KEY nas configurações de Secrets do AI Studio." 
        });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const prompt = `Escreva um post publicitário de alta conversão para divulgar a venda deste caminhão nas redes sociais (WhatsApp, Instagram e Facebook).
Dados do Caminhão:
- Marca: ${truck.marca}
- Modelo: ${truck.modelo}
- Preço: R$ ${truck.preco.toLocaleString('pt-BR')}
- Ano: ${truck.ano}
- Quilometragem: ${truck.km.toLocaleString('pt-BR')} km
- Categoria: ${truck.categoria}
- Estado: ${truck.estado}
- Descrição original: ${truck.descricao || 'Excelente estado de conservação.'}

Tom da escrita desejado: ${tone || 'Persuasivo comercial com gatilhos de urgência'}.

Regras:
1. Inclua emojis atraentes e organize o texto em tópicos limpos.
2. Destaque os benefícios do veículo para motoristas e frotistas (ex: pronto para trabalhar, economia de combustível, robustez).
3. Adicione uma chamada para ação (CTA) convidando para chamar no WhatsApp.
4. Forneça o resultado formatado em Markdown com seções separadas para:
   - Copy Curta (ideal para WhatsApp Status / Stories)
   - Copy Completa (ideal para Feed do Instagram / Facebook)
   - Hashtags estratégicas de transporte e caminhões.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "Você é um Copywriter Publicitário Sênior especializado no mercado de transportes e vendas de caminhões pesados e implementos rodoviários no Brasil."
        }
      });

      res.json({ copy: response.text });
    } catch (error: any) {
      console.error("Erro na geração de copy Gemini:", error);
      res.status(500).json({ error: error.message || "Erro interno ao processar a copy com IA" });
    }
  });

  // Configuração do Vite Middleware em desenvolvimento ou arquivos estáticos em produção
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
}

startServer();
