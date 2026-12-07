import { Text } from "@modules/common/components/ui"


const MedusaCTA = () => {
  return (
    <Text className="runa-powered-by flex items-center gap-x-2 txt-compact-small-plus">
      Powered by
      <span className="font-semibold text-[#f5e6d8]">Runa-Labs</span>
      <span aria-hidden="true">&amp;</span>
      <span className="font-semibold text-[#f5e6d8]">Ander-Labs</span>
    </Text>
  )
}

export default MedusaCTA
