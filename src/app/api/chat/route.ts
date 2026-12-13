import { NextResponse } from 'next/server';

const API_TIMEOUT = 10000;

export async function POST(req: Request) {
  const timeoutController = new AbortController();
  const timeout = setTimeout(() => timeoutController.abort(), API_TIMEOUT);
  
  const greetings = [
    "bonjour", "salut", "coucou", "hello", "hi", "hey", 
    "bonsoir", "bon matin", "bon après-midi", "yo",
    "bonjour à tous", "allô", "à l'aide", "help", "s'il vous plaît",
    "je cherche", "j'ai besoin d'aide", "support", "assistance",
    "urgent", "urgence", "problème", "situation critique",
    "est-ce que", "est-ce qu'on peut", "pouvez-vous", "pourriez-vous"
  ];
  
  const goodbyes = [
    "merci", "merci beaucoup", "merci bien", "c'est bon", 
    "c'est ok", "ok", "parfait", "super", "génial", "nickel",
    "ça marche", "ça va", "résolu", "terminé", "fin", 
    "je n'ai plus besoin", "plus de problème", "plus de souci",
    "bye", "au revoir", "bonne journée", "bonne soirée",
    "à plus", "a+", "ciao", "adieu", "bye bye", "ok merci",
    "parfait merci", "ça va aller", "je me débrouille",
    "je vais essayer", "je reviendrai", "plus tard"
  ];

  function detectConversationState(message: string): "greeting" | "goodbye" | "technical" {
    const lowerMessage = message.toLowerCase().trim();
    
    if (greetings.some(word => lowerMessage.includes(word))) {
      return "greeting";
    }
    
    if (goodbyes.some(word => 
      lowerMessage.includes(word) || 
      lowerMessage.split(/\s+/).some(token => goodbyes.includes(token))
    )) {
      return "goodbye";
    }
    
    return "technical";
  }

  try {
    const { messages } = await req.json();

    if (!Array.isArray(messages)) {
      throw new Error('Invalid messages format');
    }
    
    const lastUserMessage = messages.filter(m => m.role === 'user').pop()?.content || '';
    const conversationState = detectConversationState(lastUserMessage);

    if (conversationState === 'greeting') {
      return NextResponse.json({
        content: "🖥️ Bonjour ! Décrivez votre problème technique en détail et je vous guiderai vers une solution."
      });
    }

    if (conversationState === 'goodbye') {
      return NextResponse.json({
        content: "✅ Intervention terminée. N'hésitez pas à nous recontacter si besoin. Bonne journée !"
      });
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      signal: timeoutController.signal,
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "HTTP-Referer": "",
        "X-Title": "",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        "model": "deepseek/deepseek-v3-base:free",
        "messages": [
          {
            "role": "system",
            "content": `[DIRECTIVES STRICTES - SUPPORT TECHNIQUE]

1. Poser UNE seule question claire à la fois pour comprendre le problème
2. Ne jamais donner plus de 3 solutions maximum
3. Toujours séparer les solutions par un saut de ligne
4. Être concis et technique sans être trop verbeux
5. Demander des précisions si le problème n'est pas clair
6. Numéroter les solutions (1., 2., 3.) avec un saut de ligne entre chacune
7. Répondre uniquement en texte brut sans formatage

Exemple de réponse idéale:
"L'ordinateur ne s'allume plus du tout? Avez-vous vérifié:
1. La prise électrique est-elle branchée?

2. Le câble d'alimentation est-il correctement connecté?

3. La prise fonctionne-t-elle avec un autre appareil?"`
          },
          ...messages.filter(msg => msg.role && msg.content)
        ],
        "temperature": 0.3,
        "max_tokens": 300 // Réponse plus courte
      })
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
    }

    const data = await response.json();
    let reply = data.choices[0]?.message?.content || "Je n'ai pas pu générer de réponse. Veuillez réessayer.";
    
    // Nettoyage minimal du texte
    reply = reply.replace(/\*\*/g, '')
                .replace(/#/g, '')
                .replace(/```/g, '')
                .replace(/\n\s*\n/g, '\n\n'); // Normaliser les sauts de ligne

    return NextResponse.json({ 
      content: reply,
      metadata: {
        model: data.model,
        tokens: data.usage?.total_tokens
      }
    });

  } catch (error: any) {
    clearTimeout(timeout);
    console.error('API Error:', error);

    const errorMessage = error.name === 'AbortError' 
      ? "La requête a expiré. Veuillez réessayer."
      : error.message || "Difficulté technique. Veuillez réessayer plus tard.";

    return NextResponse.json(
      { 
        error: `🔧 ${errorMessage}`,
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      },
      { status: error.name === 'AbortError' ? 408 : 500 }
    );
  }
}