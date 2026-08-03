export const mockDisasters = [
  { disasterNumber: 4791, state: 'TX', declarationType: 'DR', declarationDate: '2024-05-17T00:00:00.000Z', incidentType: 'Severe Storm', title: 'Severe Storms, Straight-line Winds, Tornadoes, and Flooding', designatedArea: 'Harris (County)', incidentBeginDate: '2024-04-26T00:00:00.000Z', incidentEndDate: '2024-06-05T00:00:00.000Z', iaProgramDeclared: true, paProgramDeclared: true, hmProgramDeclared: true, source: 'preview' },
  { disasterNumber: 4788, state: 'IA', declarationType: 'DR', declarationDate: '2024-05-24T00:00:00.000Z', incidentType: 'Severe Storm', title: 'Severe Storms, Tornadoes, and Flooding', designatedArea: 'Polk (County)', incidentBeginDate: '2024-05-20T00:00:00.000Z', incidentEndDate: '2024-05-31T00:00:00.000Z', iaProgramDeclared: true, paProgramDeclared: true, hmProgramDeclared: true, source: 'preview' },
  { disasterNumber: 4763, state: 'CA', declarationType: 'DR', declarationDate: '2024-02-19T00:00:00.000Z', incidentType: 'Severe Storm', title: 'Severe Storms and Flooding', designatedArea: 'Los Angeles (County)', incidentBeginDate: '2024-01-31T00:00:00.000Z', incidentEndDate: '2024-02-09T00:00:00.000Z', iaProgramDeclared: true, paProgramDeclared: true, hmProgramDeclared: true, source: 'preview' },
  { disasterNumber: 4759, state: 'WA', declarationType: 'DR', declarationDate: '2024-02-15T00:00:00.000Z', incidentType: 'Fire', title: 'Wildfires', designatedArea: 'Spokane (County)', incidentBeginDate: '2023-08-18T00:00:00.000Z', incidentEndDate: '2023-08-25T00:00:00.000Z', iaProgramDeclared: true, paProgramDeclared: true, hmProgramDeclared: true, source: 'preview' },
  { disasterNumber: 4743, state: 'HI', declarationType: 'DR', declarationDate: '2023-08-10T00:00:00.000Z', incidentType: 'Fire', title: 'Hawaii Wildfires', designatedArea: 'Maui (County)', incidentBeginDate: '2023-08-08T00:00:00.000Z', incidentEndDate: '2023-09-30T00:00:00.000Z', iaProgramDeclared: true, paProgramDeclared: true, hmProgramDeclared: true, source: 'preview' },
  { disasterNumber: 4673, state: 'FL', declarationType: 'DR', declarationDate: '2022-09-29T00:00:00.000Z', incidentType: 'Hurricane', title: 'Hurricane Ian', designatedArea: 'Lee (County)', incidentBeginDate: '2022-09-23T00:00:00.000Z', incidentEndDate: '2022-11-04T00:00:00.000Z', iaProgramDeclared: true, paProgramDeclared: true, hmProgramDeclared: true, source: 'preview' }
];

export function previewProfile(number) {
  const seed = mockDisasters.find((item) => String(item.disasterNumber) === String(number)) || mockDisasters[0];
  return {
    disaster: { ...seed, areaCount: 4 },
    areas: [seed.designatedArea, 'Adjacent designated area', 'Additional designated area', 'Statewide'].map((designatedArea, index) => ({ ...seed, designatedArea, id: `${seed.disasterNumber}-${index}` })),
    assistance: { validRegistrations: 28450, approvedForAssistance: 12870, totalApprovedIhpAmount: 74600000, repairReplaceAmount: 24800000, rentalAmount: 19600000, otherNeedsAmount: 30200000, rows: 12, partial: false },
    source: 'preview'
  };
}
