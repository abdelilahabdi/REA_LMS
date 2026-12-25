export function validProgress(value) {
  return Number.isFinite(value) && value >= 0 && value <= 100;
}

// La validation d'une ressource seule ne change jamais l'accès à un module.
export function previewConsultation(program, moduleId, resourceId) {
  const selected = program?.modules.find(item => item._id === moduleId);
  const resource = selected?.resources.find(item => item._id === resourceId);
  if (!resource || resource.consulted || selected.state === "locked") return program;

  const { totalModules, totalResources, completedModules, consultedResources } = program.progress;
  const total = totalModules + totalResources;
  const consulted = consultedResources + 1;
  const percentage = Math.round(((completedModules + consulted) / total) * 10000) / 100;
  return {
    ...program,
    progress: {
      ...program.progress,
      consultedResources: consulted,
      percentage: validProgress(percentage) ? percentage : program.progress.percentage,
    },
    modules: program.modules.map(item => item !== selected ? item : {
      ...item,
      resources: item.resources.map(entry => entry === resource ? { ...entry, consulted: true } : entry),
    }),
  };
}
