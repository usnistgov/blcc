import { View, Text } from "@react-pdf/renderer";
import type { Summary } from "blcc-format/ExportTypes";
import { styles } from "components/pdf/pdfStyles";
import { Checkmark, Grid, SmallText, Title } from "../components/GeneralComponents";
import { LCCBaselineTable, LCCResultsTable, NPVSubTables } from "./ResultsSummaryTables";
import { dollarFormatter, numberFormatter, percentFormatter } from "util/Util";
import type { LccBaselineRow, LccComparisonRow, LCCResourceRow } from "util/ResultCalculations";
import type { Alternative } from "blcc-format/Format";

const lifeCycleComparisonColumns = [
    { name: "Alternative", key: "name" },
    {
        name: "Base Case",
        key: "baseline",
        renderCell: (row: LccBaselineRow) => (row.baseline ? <Checkmark /> : <></>),
    },
    { name: "Investment", key: "investment", formatter: dollarFormatter },
    { name: "Life Cycle Cost", key: "lifeCycleCost", formatter: dollarFormatter },
    {
        name: "Energy",
        key: "energy",
        renderCell: (row: LccComparisonRow) => <SmallText text={`${numberFormatter.format(row.energy)} gJ`} />,
    },
    { name: "GHG Emissions (kg CO2e)", key: "ghgEmissions", formatter: numberFormatter },
];

const lifeCycleBaselinePt1Columns = [
    { name: "Alternative", key: "name", headerStyles: { fontSize: 9 } },
    {
        name: "Base Case",
        key: "baseline",
        renderCell: (row: LccBaselineRow) => (row.baseline ? <Checkmark /> : <></>),
    },
    { name: "LCC", key: "lcc", formatter: dollarFormatter },
    { name: "Investment", key: "investment", formatter: dollarFormatter, headerStyles: { fontSize: 9 } },
    { name: "Net Savings", key: "netSavings", formatter: dollarFormatter }
];


const lifeCycleBaselinePt2Columns = [
    { name: "SIR", key: "sir", formatter: numberFormatter },
    { name: "AIRR", key: "airr", formatter: percentFormatter },
    { name: "SPP", key: "spp", formatter: numberFormatter },
    { name: "DPP", key: "dpp", formatter: numberFormatter },
    {
        name: "Change in Energy",
        key: "deltaEnergy",
        renderCell: (row: LccBaselineRow) => <SmallText text={`${numberFormatter.format(row.deltaEnergy)} gJ`} />,
    },
    { name: "Change in GHG (kg CO2e)", key: "deltaGhg", formatter: numberFormatter },
];

type ResultSummaryProps = {
    alternatives: Alternative[];
    summary: Summary;
};

export default function ResultsSummary({ alternatives, summary }: ResultSummaryProps) {
    const alternativeSets = [];
    for (let i = 0; i < alternatives.length; i += 5) {
        alternativeSets.push(alternatives.slice(i, i + 5));
    }

    return (
        <>
            <View style={styles.section}>
                <Title title="Summary" />
            </View>
            <View>
                <LCCResultsTable columns={lifeCycleComparisonColumns} rows={summary.lccComparisonRows} />
                <LCCBaselineTable columnsPt1={lifeCycleBaselinePt1Columns} columnsPt2={lifeCycleBaselinePt2Columns} rows={summary.lccBaseline} />
                <NPVSubTables alternativeSets={alternativeSets} rows={summary.npvCosts} />
            </View>
        </>
    );
}
