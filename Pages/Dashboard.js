import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, CheckCircle, XCircle, AlertCircle, TrendingUp, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: solicitacoes = [], isLoading } = useQuery({
    queryKey: ['horasExtras'],
    queryFn: () => base44.entities.HoraExtra.list('-created_date'),
  });

  const getStats = () => {
    if (user?.cargo === "encarregado") {
      const minhas = solicitacoes.filter(s => s.encarregado_email === user.email);
      return {
        total: minhas.length,
        pendentes: minhas.filter(s => s.status === "pendente").length,
        aprovadas: minhas.filter(s => s.status === "aprovada").length,
        reprovadas: minhas.filter(s => s.status === "reprovada").length,
      };
    }
    
    if (user?.cargo === "gestor") {
      return {
        total: solicitacoes.length,
        pendentes: solicitacoes.filter(s => s.status === "pendente").length,
        aprovadas: solicitacoes.filter(s => s.status === "aprovada").length,
        reprovadas: solicitacoes.filter(s => s.status === "reprovada").length,
      };
    }
    
    if (user?.cargo === "tecnico") {
      const minhas = solicitacoes.filter(s => 
        s.funcionario === user.full_name && s.status === "aprovada"
      );
      const totalHoras = minhas.reduce((sum, s) => sum + (s.total_horas || 0), 0);
      return {
        total: minhas.length,
        totalHoras: totalHoras.toFixed(1),
        esteMes: minhas.filter(s => {
          const data = new Date(s.data);
          const hoje = new Date();
          return data.getMonth() === hoje.getMonth() && data.getFullYear() === hoje.getFullYear();
        }).length,
      };
    }
    
    return {};
  };

  const stats = getStats();

  const getRecentSolicitacoes = () => {
    if (user?.cargo === "encarregado") {
      return solicitacoes.filter(s => s.encarregado_email === user.email).slice(0, 5);
    }
    if (user?.cargo === "gestor") {
      return solicitacoes.filter(s => s.status === "pendente").slice(0, 5);
    }
    if (user?.cargo === "tecnico") {
      return solicitacoes.filter(s => 
        s.funcionario === user.full_name && s.status === "aprovada"
      ).slice(0, 5);
    }
    return [];
  };

  const getStatusColor = (status) => {
    switch(status) {
      case "aprovada": return "bg-green-100 text-green-800 border-green-200";
      case "reprovada": return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-yellow-100 text-yellow-800 border-yellow-200";
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case "aprovada": return <CheckCircle className="w-4 h-4" />;
      case "reprovada": return <XCircle className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  if (!user?.cargo) {
    return (
      <div className="p-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Configure seu Perfil</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600 mb-4">
              Por favor, configure seu cargo para acessar o sistema.
            </p>
            <Link to={createPageUrl("ConfigurarPerfil")}>
              <Button>Configurar Perfil</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Bem-vindo, {user.full_name}
          </h1>
          <p className="text-slate-600 mt-1 capitalize">
            {user.cargo} - {user.obra_atual || "Sem obra definida"}
          </p>
        </div>

        {user.cargo === "encarregado" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  Total de Solicitações
                </CardTitle>
                <Clock className="w-5 h-5 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{stats.total}</div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-yellow-500 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  Pendentes
                </CardTitle>
                <AlertCircle className="w-5 h-5 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{stats.pendentes}</div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  Aprovadas
                </CardTitle>
                <CheckCircle className="w-5 h-5 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{stats.aprovadas}</div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-red-500 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  Reprovadas
                </CardTitle>
                <XCircle className="w-5 h-5 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{stats.reprovadas}</div>
              </CardContent>
            </Card>
          </div>
        )}

        {user.cargo === "gestor" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  Total de Solicitações
                </CardTitle>
                <Users className="w-5 h-5 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{stats.total}</div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-yellow-500 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  Aguardando Aprovação
                </CardTitle>
                <AlertCircle className="w-5 h-5 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{stats.pendentes}</div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  Aprovadas
                </CardTitle>
                <CheckCircle className="w-5 h-5 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{stats.aprovadas}</div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-red-500 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  Reprovadas
                </CardTitle>
                <XCircle className="w-5 h-5 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{stats.reprovadas}</div>
              </CardContent>
            </Card>
          </div>
        )}

        {user.cargo === "tecnico" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  Total de Horas Extras
                </CardTitle>
                <Clock className="w-5 h-5 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{stats.totalHoras}h</div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  Solicitações Aprovadas
                </CardTitle>
                <CheckCircle className="w-5 h-5 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{stats.total}</div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-orange-500 hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">
                  Este Mês
                </CardTitle>
                <TrendingUp className="w-5 h-5 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-slate-900">{stats.esteMes}</div>
              </CardContent>
            </Card>
          </div>
        )}

        <Card className="shadow-lg">
          <CardHeader className="border-b border-slate-200">
            <CardTitle className="flex items-center justify-between">
              <span>
                {user.cargo === "gestor" ? "Solicitações Pendentes" : 
                 user.cargo === "tecnico" ? "Minhas Horas Extras Recentes" :
                 "Minhas Solicitações Recentes"}
              </span>
              <Link to={createPageUrl(
                user.cargo === "gestor" ? "AprovarSolicitacoes" :
                user.cargo === "tecnico" ? "MinhasHoras" :
                "MinhasSolicitacoes"
              )}>
                <Button variant="outline" size="sm">Ver Todas</Button>
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-6 space-y-4">
                {[1,2,3].map(i => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-12 w-12 rounded" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-3 w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : getRecentSolicitacoes().length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Nenhuma solicitação encontrada</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {getRecentSolicitacoes().map((solicitacao) => (
                  <div key={solicitacao.id} className="p-6 hover:bg-slate-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-slate-900">{solicitacao.funcionario}</h3>
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(solicitacao.status)}`}>
                            {getStatusIcon(solicitacao.status)}
                            {solicitacao.status.charAt(0).toUpperCase() + solicitacao.status.slice(1)}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 mb-1">
                          <strong>Obra:</strong> {solicitacao.obra}
                        </p>
                        <p className="text-sm text-slate-600 mb-1">
                          <strong>Data:</strong> {new Date(solicitacao.data).toLocaleDateString('pt-BR')} | 
                          <strong> Horário:</strong> {solicitacao.horario_inicio} - {solicitacao.horario_fim}
                        </p>
                        <p className="text-sm text-slate-600">
                          <strong>Total:</strong> {solicitacao.total_horas}h
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}