import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent } from '@clerk/nextjs/server';
import prisma from '@/lib/prisma';

export async function POST(req: Request) {
    const SIGNING_SECRET = process.env.CLERK_WEBHOOK_SECRET;

    if (!SIGNING_SECRET) {
        throw new Error('CLERK_WEBHOOK_SECRET is not set');
    }

    const headerPayload = headers();
    const svix_id = headerPayload.get('svix-id');
    const svix_signature = headerPayload.get('svix-signature');
    const svix_timestamp = headerPayload.get('svix-timestamp');

    if (!svix_id || !svix_timestamp || !svix_signature) {
        return new Response('Missing required headers', { status: 400 });
    }

    const payload = await req.json();
    const body = JSON.stringify(payload);

    const wh = new Webhook(SIGNING_SECRET);
    let evt: WebhookEvent;

    try {
        evt = wh.verify(body, {
            'svix-id': svix_id,
            'svix-signature': svix_signature,
            'svix-timestamp': svix_timestamp,
        }) as WebhookEvent;
    } catch (err) {
        console.error('Webhook verification failed:', err);
        return new Response('Invalid signature', { status: 400 });
    }

    const eventType = evt.type;
    console.log(`Webhook received: ${eventType}`);

    try {
        if (eventType === "user.created") {
            const { id, email_addresses, first_name, last_name, phone_numbers, public_metadata } = evt.data;
            
            // Extract user data from Clerk payload
            const email = email_addresses?.[0]?.email_address;
            const phoneNumber = phone_numbers?.[0]?.phone_number;
            const role = public_metadata?.role || 'User'; // Default role if not specified
            
            // Create user in your database
            await prisma.user.create({
                data: {
                    id,
                    nom: `${first_name} ${last_name}`.trim(),
                    email: email || '',
                    role :'',
                    mot_de_passe: '', // No password stored as auth is handled by Clerk
                    // Initialize empty relations - these can be updated later
                    idE: '', // Will be updated when assigned to établissement
                    idB: '', // Will be updated when assigned to bureau
                }
            });

            // Create role-specific record if needed
            if (role === 'Directeur') {
                await prisma.directeur.create({
                    data: { userId: id }
                });
            } else if (role === 'Personnel') {
                await prisma.personnel.create({
                    data: { userId: id, fonction: 'Comptable' }
                });}
                else if (role === 'Responsable') {
                    await prisma.responsable.create({
                        data: { userId: id, service: 'Ressources_Humaines' }
                    });
            }
            else if (role === 'Technicien') {
                await prisma.technicien.create({
                    data: { userId: id, specialite: 'Reseaux_et_telecommunications' }
                });
        }
            
            // Add other role-specific creations as needed
        }
        else if (eventType === "user.updated") {
            // Handle user updates if needed
        }
        else if (eventType === "user.deleted") {
            // Handle user deletion
            await prisma.user.delete({ where: { id: evt.data.id } });
        }

        return new Response('Webhook processed successfully', { status: 200 });
    } catch (err) {
        console.error('Database operation failed:', err);
        return new Response('Internal server error', { status: 500 });
    }
}