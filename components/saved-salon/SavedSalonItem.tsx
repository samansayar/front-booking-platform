import { Salon } from "@/lib/types"
import SalonCard from "../explore/SalonCard"

export default function SavedSalonItem({ salon }: { salon: Salon }) {
    return (
        <div className="w-full">
            <SalonCard salon={salon} />
        </div>
    )
}
