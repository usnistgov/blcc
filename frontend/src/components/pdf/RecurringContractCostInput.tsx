import { View } from "@react-pdf/renderer";
import type { Project, RecurringContractCost } from "blcc-format/Format";
import {
    CostName,
    CostSavings,
    Description,
    InitialCost,
    InitialOccurence,
    RateOfChangeValue,
    Recurring,
} from "components/pdf/components/CostComponents";

type RecurringContractCostInputProps = {
    cost: RecurringContractCost;
    year: number;
    project: Project;
};

export default function RecurringContractCostInput({ cost, year, project }: RecurringContractCostInputProps) {
    return (
        <View key={cost.id}>
            <CostName cost={cost} />

            <Description cost={cost} />

            <InitialOccurence cost={cost} />

            <CostSavings cost={cost} />

            <InitialCost cost={cost} />

            <RateOfChangeValue cost={cost} year={year} project={project} />

            <Recurring cost={cost} />
        </View>
    );
}
