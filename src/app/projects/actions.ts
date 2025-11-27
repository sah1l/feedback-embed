'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createProject(formData: FormData) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) redirect('/login')

    const name = formData.get('name') as string
    const domain = formData.get('domain') as string

    const { error } = await supabase
        .from('projects')
        .insert({
            user_id: user.id,
            name,
            domain
        })

    if (error) {
        console.error('Create project error:', error)
        // In a real app, we'd return the error to the form
        return { error: error.message }
    }

    revalidatePath('/dashboard')
    redirect('/dashboard')
}
