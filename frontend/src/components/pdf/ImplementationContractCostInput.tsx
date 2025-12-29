import { View } from "@react-pdf/renderer";
import type { ImplementationContractCost, Project } from "blcc-format/Format";
import {
    CostName,
    CostSavings,
    Description,
    InitialCost,
    InitialOccurence,
    RateOfChangeValue,
} from "./components/CostComponents";
import { dollarFormatterPrecise } from "util/Util";
import { LabeledText } from "./components/GeneralComponents";

type ImplementationContractCostInputProps = {
    cost: ImplementationContractCost;
    project: Project;
};

export default function ImplementationContractCostInput({ cost, project }: ImplementationContractCostInputProps) {
    return (
        <View key={cost.id}>
            <CostName cost={cost} />

            <Description cost={cost} />

            <InitialOccurence cost={cost} />

            <CostSavings cost={cost} />

            {cost.cost ? (
                <LabeledText
                    label={cost.costSavings ? "Savings" : "Cost"}
                    text={dollarFormatterPrecise.format(cost?.cost)}
                />
            ) : null}

            <InitialCost cost={cost} />

            <RateOfChangeValue cost={cost} project={project} />
        </View>
    );
}
