"use client";

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function WorkingHoursPage() {
    return (
        <div className="p-6">
            <Breadcrumb className="mb-6">
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/dashboard">داشبورد</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>ساعات کاری</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            <Card>
                <CardHeader>
                    <CardTitle>ساعات کاری</CardTitle>
                    <CardDescription>
                        GET/PUT /api/v1/working-hours/salons/:salonId — روزهای هفته (۰=یکشنبه تا ۶=شنبه) و بازه‌های زمانی.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-zinc-500">انتخاب سالن و تنظیم ساعات به‌زودی پیاده‌سازی می‌شود.</p>
                </CardContent>
            </Card>
        </div>
    );
}

const Data = [
    {
        "weekday": 0,
        "isClosed": true,
        "workingHours": []
    },
    {
        "id": "cmm6hej1l0001axvjidozziub",
        "salonId": "cmm3we4wi0007axkrij8piups",
        "weekday": 1,
        "isClosed": false,
        "workingHours": [
            {
                "id": "cmm6hf8rx0006axvjzwjsr98z",
                "workingDayId": "cmm6hej1l0001axvjidozziub",
                "startTime": "09:00",
                "endTime": "10:00"
            },
            {
                "id": "cmm6hf8ry0007axvj5dd86a2k",
                "workingDayId": "cmm6hej1l0001axvjidozziub",
                "startTime": "10:00",
                "endTime": "11:00"
            }
        ]
    },
    {
        "id": "cmm6hgd3j0009axvjvtc0fivg",
        "salonId": "cmm3we4wi0007axkrij8piups",
        "weekday": 2,
        "isClosed": false,
        "workingHours": [
            {
                "id": "cmm6hgd4j000aaxvjqwxqsaab",
                "workingDayId": "cmm6hgd3j0009axvjvtc0fivg",
                "startTime": "09:00",
                "endTime": "10:00"
            },
            {
                "id": "cmm6hgd4j000baxvjvon4lgjx",
                "workingDayId": "cmm6hgd3j0009axvjvtc0fivg",
                "startTime": "10:00",
                "endTime": "11:00"
            }
        ]
    },
    {
        "id": "cmm6hgpaf000daxvjjch54086",
        "salonId": "cmm3we4wi0007axkrij8piups",
        "weekday": 3,
        "isClosed": false,
        "workingHours": [
            {
                "id": "cmm6hgpat000eaxvj0ywi483g",
                "workingDayId": "cmm6hgpaf000daxvjjch54086",
                "startTime": "09:00",
                "endTime": "10:00"
            },
            {
                "id": "cmm6hgpat000faxvjwt75yokr",
                "workingDayId": "cmm6hgpaf000daxvjjch54086",
                "startTime": "10:00",
                "endTime": "11:00"
            }
        ]
    },
    {
        "id": "cmm6hgr82000haxvjukx8cd91",
        "salonId": "cmm3we4wi0007axkrij8piups",
        "weekday": 4,
        "isClosed": false,
        "workingHours": [
            {
                "id": "cmm6hgr8b000iaxvjr2tipmkk",
                "workingDayId": "cmm6hgr82000haxvjukx8cd91",
                "startTime": "09:00",
                "endTime": "10:00"
            },
            {
                "id": "cmm6hgr8b000jaxvjns7jnim5",
                "workingDayId": "cmm6hgr82000haxvjukx8cd91",
                "startTime": "10:00",
                "endTime": "11:00"
            }
        ]
    },
    {
        "id": "cmm6hgtr9000laxvjbugpojr6",
        "salonId": "cmm3we4wi0007axkrij8piups",
        "weekday": 5,
        "isClosed": false,
        "workingHours": [
            {
                "id": "cmm6hgtri000maxvjq020nnww",
                "workingDayId": "cmm6hgtr9000laxvjbugpojr6",
                "startTime": "09:00",
                "endTime": "10:00"
            },
            {
                "id": "cmm6hgtri000naxvj7qlh3n18",
                "workingDayId": "cmm6hgtr9000laxvjbugpojr6",
                "startTime": "10:00",
                "endTime": "11:00"
            }
        ]
    },
    {
        "id": "cmm6hej340004axvjvbrbd6w2",
        "salonId": "cmm3we4wi0007axkrij8piups",
        "weekday": 6,
        "isClosed": true,
        "workingHours": []
    }
]
