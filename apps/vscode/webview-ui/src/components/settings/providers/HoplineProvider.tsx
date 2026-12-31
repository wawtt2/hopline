import { Mode } from "@shared/storage/types"
import { HoplineAccountInfoCard } from "../HoplineAccountInfoCard"
import HoplineModelPicker from "../HoplineModelPicker"

/**
 * Props for the HoplineProvider component
 */
interface HoplineProviderProps {
	showModelOptions: boolean
	isPopup?: boolean
	currentMode: Mode
	initialModelTab?: "recommended" | "free"
}

/**
 * The Hopline provider configuration component
 */
export const HoplineProvider = ({ showModelOptions, isPopup, currentMode, initialModelTab }: HoplineProviderProps) => {
	return (
		<div>
			{/* Hopline Account Info Card */}
			<div style={{ marginBottom: 14, marginTop: 4 }}>
				<HoplineAccountInfoCard />
			</div>

			{showModelOptions && (
				<HoplineModelPicker
					currentMode={currentMode}
					initialTab={initialModelTab}
					isPopup={isPopup}
					showProviderRouting={true}
				/>
			)}
		</div>
	)
}
