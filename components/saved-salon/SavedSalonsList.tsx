"use client"

import SavedSalonItem from "./SavedSalonItem"
import SavedSalonsSkeleton from "./SavedSalonsSkeleton"
import SavedSalonsEmpty from "./SavedSalonsEmpty"
import { useSavedSalonsQuery } from "@/lib/queries/saved-salons"

export default function SavedSalonsList() {
    const { data, isLoading } = useSavedSalonsQuery()

    // console.log(data)
    if (isLoading) {
        return <SavedSalonsSkeleton />
    }

    if (!data?.data?.length) {
        return <SavedSalonsEmpty />
    }
    return (
        <div className="grid gap-2 grid-cols-2 lg:grid-cols-3 mt-4">
            {data.data.map((item: any) => (
                <SavedSalonItem key={item.id} salon={item.salon} />
            ))}
        </div>
    )
}
