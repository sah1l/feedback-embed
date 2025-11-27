"use client"

import { useEffect } from "react"
import { User } from "@supabase/supabase-js"

export default function FeedbackIdentifier({ user }: { user: User | null }) {
    useEffect(() => {
        if (user?.email && window.Offsprint) {
            window.Offsprint.identify(user.email)
        }
    }, [user])

    return null
}
