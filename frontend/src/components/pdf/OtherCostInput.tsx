import { Text, View } from "@react-pdf/renderer";
import {
    CostName,
    Description,
    InitialOccurence,
    NumberOfUnits,
    RateOfChangeUnits,
    RateOfChangeValue,
    RateOfRecurrence,
    Recurring,
} from "./components/CostComponents";

import type { OtherCost, Project } from "blcc-format/Format";
import { styles } from "./pdfStyles";
import { dollarFormatterPrecise } from "util/Util";
import { LabeledText } from "./components/GeneralComponents";
import { BcnType } from "@lrd/e3-sdk";

type OtherCostInputProps = {
    cost: OtherCost;
    year: number;
    project: Project;
};

export default function OtherCostInput({ cost, year, project }: OtherCostInputProps) {
    return (
        <View key={cost.id}>
            <CostName cost={cost} />

            <Description cost={cost} />

            {cost?.tags ? (
                <View style={styles.key}>
                    <Text style={styles.text}>Tags:&nbsp;</Text>
                    {cost?.tags?.map((tag: string) => (
                        <Text key={tag} style={styles.tag}>
                            {tag}
                        </Text>
                    ))}
                </View>
            ) : null}

            <LabeledText label="Cost or Benefit" text={cost?.costSavings ? BcnType.COST : BcnType.BENEFIT} />

            <InitialOccurence cost={cost} />

            {cost?.valuePerUnit ? (
                <LabeledText
                    label="Value per Unit"
                    text={`${dollarFormatterPrecise.format(cost?.valuePerUnit)} ${cost?.unit === undefined ? "" : `per ${cost?.unit}`}`}
                />
            ) : null}

            {cost?.numberOfUnits ? <NumberOfUnits cost={cost} /> : null}

            <Recurring cost={cost} />

            {cost?.recurring ? (
                <>
                    <RateOfRecurrence cost={cost} />
                    <RateOfChangeValue cost={cost} year={year} project={project} />
                    <RateOfChangeUnits cost={cost} year={year} />
                </>
            ) : null}
        </View>
    );
}
