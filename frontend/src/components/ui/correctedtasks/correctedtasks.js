// correctedtasks.js
import DefaultSolution from './solutions/DefaultSolution';
import MultipleChoiceSolution from './solutions/MultipleChoiceSolution';
import OrderedSolution from './solutions/OrderedSolution';
import TableSolution from './solutions/TableSolution';
import DefaultExplanation from './explenations/DefaultExplanation';
import FreelyWordedSolution from './solutions/FreelyWordedSolution';

// Feladattípusonként: melyik komponens mutassa a megoldást (Solution)
// és a magyarázatot (Explanation). `null` = nem jelenik meg semmi.
export const taskTypes = {
    rovid_valasz: {
        Solution: DefaultSolution,
        Explanation: DefaultExplanation,
        aiGraded: false
    },
    tobb_opcio: {
        Solution: MultipleChoiceSolution,
        Explanation: DefaultExplanation,
        aiGraded: false
    },
    tobb_valasz: {
        Solution: MultipleChoiceSolution,
        Explanation: DefaultExplanation,
        aiGraded: false
    },
    sorba_rendezos: {
        Solution: OrderedSolution,
        Explanation: DefaultExplanation,
        aiGraded: false
    },
    tablazatos_feladat: {
        Solution: TableSolution,
        Explanation: DefaultExplanation,
        aiGraded: false
    },
    szabadon_fogalmazott_valasz: {
        Solution: FreelyWordedSolution,
        Explanation: DefaultExplanation,
        aiGraded: true
    }
};

export const fallbackType = {
    Solution: DefaultSolution,
    Explanation: null,
};