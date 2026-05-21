export interface formItemInter {
    label: string | number
    prop: string
    type: string
    placeholder: string
    options?: { label: string, value: string | number }[]
    // col?: Record<string, number>
}